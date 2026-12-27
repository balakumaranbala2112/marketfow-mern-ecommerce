import { useState } from "react";
import { useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { CreditCard, LoaderCircle, ShieldCheck, Truck } from "lucide-react";

import { useCart } from "../../features/cart/hooks/useCart.js";
import { useCreateOrder } from "../../features/orders/hooks/useOrders.js";
import {
  createRazorpayOrder,
  verifyRazorpayPayment,
  markRazorpayPaymentFailed,
} from "../../features/orders/paymentApi.js";
import { useRazorpayCheckout } from "../../features/orders/hooks/useRazorpayCheckout.js";
import useAuthStore from "../../stores/authStore.js";
import useToastStore from "../../stores/toastStore.js";
import routePaths from "../../routes/routePaths.js";
import PageLoader from "../../components/common/PageLoader.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import FormInput from "../../components/common/FormInput.jsx";

function CheckoutPage() {
  const navigate = useNavigate();
  const addToast = useToastStore((s) => s.addToast);
  const user = useAuthStore((s) => s.user);
  const { data: cart, isLoading } = useCart();
  const createOrderMutation = useCreateOrder();
  const { openRazorpayCheckout } = useRazorpayCheckout();

  const [isPaymentProcessing, setIsPaymentProcessing] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: { country: "India", paymentMethod: "cod" },
  });

  const selectedPaymentMethod = watch("paymentMethod");

  if (isLoading) return <PageLoader />;

  const items = cart?.items || [];

  if (items.length === 0) {
    return (
      <EmptyState
        title="Cart is empty"
        message="Add products to your cart before checkout"
        actionLabel="Browse Products"
        actionTo={routePaths.products}
      />
    );
  }

  const shippingPrice = cart.cartTotal >= 5000 ? 0 : 50;
  const totalPrice = (cart.payableTotal || cart.cartTotal) + shippingPrice;

  function navigateToOrder(orderId) {
    navigate(
      routePaths.orderDetail.replace(":orderId", orderId),
      { replace: true },
    );
  }

  // COD order flow — uses the existing order creation endpoint.
  function handleCodOrder(shippingAddress) {
    createOrderMutation.mutate(
      { shippingAddress, paymentMethod: "cod" },
      {
        onSuccess: (res) => {
          const order = res.data.data;
          addToast({ type: "success", message: "Order placed successfully!" });
          navigateToOrder(order._id);
        },
        onError: (err) => {
          addToast({ type: "error", message: err.message });
        },
      },
    );
  }

  // Online payment flow — calls Razorpay create-order, opens modal, verifies.
  async function handleOnlinePayment(shippingAddress) {
    setIsPaymentProcessing(true);

    let createResponse;

    try {
      createResponse = await createRazorpayOrder({ shippingAddress });
    } catch (err) {
      addToast({
        type: "error",
        message: err.message || "Failed to create payment order",
      });
      setIsPaymentProcessing(false);
      return;
    }

    const { order, razorpay } = createResponse.data.data;

    try {
      // Open Razorpay checkout modal and wait for user to complete payment.
      const paymentResult = await openRazorpayCheckout({
        keyId: razorpay.keyId,
        orderId: razorpay.orderId,
        amount: razorpay.amount,
        currency: razorpay.currency,
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
          phone: user?.phone || "",
        },
      });

      // Payment success — verify on backend.
      try {
        await verifyRazorpayPayment({
          orderId: order._id,
          razorpay_order_id: paymentResult.razorpay_order_id,
          razorpay_payment_id: paymentResult.razorpay_payment_id,
          razorpay_signature: paymentResult.razorpay_signature,
        });

        addToast({
          type: "success",
          message: "Payment successful! Order confirmed.",
        });
        navigateToOrder(order._id);
      } catch (verifyErr) {
        addToast({
          type: "error",
          message:
            verifyErr.message ||
            "Payment verification failed. Please contact support.",
        });
        navigateToOrder(order._id);
      }
    } catch (paymentErr) {
      // Payment failed or was dismissed by user.
      try {
        await markRazorpayPaymentFailed({
          orderId: order._id,
          razorpay_order_id: razorpay.orderId,
          razorpay_payment_id: paymentErr.razorpay_payment_id || "",
          reason: paymentErr.reason || "Payment failed or cancelled",
        });
      } catch {
        // Silently ignore failure-marking errors — the order is already
        // in pending state and will be cleaned up by the backend job.
      }

      if (paymentErr.dismissed) {
        addToast({
          type: "warning",
          message:
            "Payment cancelled. You can retry from your orders page.",
        });
      } else {
        addToast({
          type: "error",
          message: paymentErr.reason || "Payment failed. Please try again.",
        });
      }

      navigateToOrder(order._id);
    } finally {
      setIsPaymentProcessing(false);
    }
  }

  const onSubmit = (data) => {
    const { paymentMethod, ...shippingAddress } = data;

    if (paymentMethod === "online") {
      handleOnlinePayment(shippingAddress);
    } else {
      handleCodOrder(shippingAddress);
    }
  };

  const isBusy = createOrderMutation.isPending || isPaymentProcessing;

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-primary">Checkout</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-text sm:text-3xl">
            Complete your order
          </h1>
        </div>

        <ol className="flex flex-wrap items-center gap-2 text-xs font-medium">
          <li className="inline-flex items-center gap-1.5 rounded-full bg-primary-tint px-3 py-1 text-primary">
            <span className="flex size-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
              1
            </span>
            Shipping
          </li>
          <li className="text-text-soft">/</li>
          <li className="inline-flex items-center gap-1.5 rounded-full bg-primary-tint px-3 py-1 text-primary">
            <span className="flex size-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
              2
            </span>
            Payment
          </li>
          <li className="text-text-soft">/</li>
          <li className="inline-flex items-center gap-1.5 rounded-full bg-surface-subtle px-3 py-1 text-text-muted">
            <span className="flex size-4 items-center justify-center rounded-full bg-border-strong text-[10px] text-text">
              3
            </span>
            Confirm
          </li>
        </ol>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* Shipping Form */}
        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-surface p-5 shadow-xs sm:p-6">
            <div className="flex items-center gap-2.5 text-base font-semibold text-text">
              <Truck className="size-5 text-primary" /> Shipping Address
            </div>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <FormInput label="Full Name" id="co-fullName" register={register("fullName", { required: "Required" })} error={errors.fullName?.message} />
              <FormInput label="Phone" id="co-phone" type="tel" register={register("phone", { required: "Required" })} error={errors.phone?.message} />
              <div className="md:col-span-2">
                <FormInput label="Address Line 1" id="co-addr1" register={register("addressLine1", { required: "Required" })} error={errors.addressLine1?.message} />
              </div>
              <div className="md:col-span-2">
                <FormInput label="Address Line 2 (optional)" id="co-addr2" register={register("addressLine2")} />
              </div>
              <FormInput label="City" id="co-city" register={register("city", { required: "Required" })} error={errors.city?.message} />
              <FormInput label="State" id="co-state" register={register("state", { required: "Required" })} error={errors.state?.message} />
              <FormInput label="Postal Code" id="co-postal" register={register("postalCode", { required: "Required" })} error={errors.postalCode?.message} />
              <FormInput label="Country" id="co-country" register={register("country", { required: "Required" })} error={errors.country?.message} />
            </div>
          </div>

          {/* Payment Method */}
          <div className="rounded-xl border border-border bg-surface p-5 shadow-xs sm:p-6">
            <div className="flex items-center gap-2.5 text-base font-semibold text-text">
              <CreditCard className="size-5 text-primary" /> Payment Method
            </div>
            <div className="mt-5 space-y-3">
              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border px-4 py-3.5 transition-all hover:border-border-strong has-[:checked]:border-primary has-[:checked]:bg-primary-tint/50">
                <input type="radio" value="cod" {...register("paymentMethod")} className="accent-primary" />
                <span className="text-sm font-medium text-text">Cash on Delivery (COD)</span>
              </label>
              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border px-4 py-3.5 transition-all hover:border-border-strong has-[:checked]:border-primary has-[:checked]:bg-primary-tint/50">
                <input type="radio" value="online" {...register("paymentMethod")} className="accent-primary" />
                <div className="flex flex-1 items-center justify-between">
                  <span className="text-sm font-medium text-text">Pay Online (UPI / Card / Netbanking)</span>
                  <ShieldCheck className="size-4 text-success" />
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="h-fit rounded-xl border border-border bg-surface p-6 shadow-xs lg:sticky lg:top-20">
          <h2 className="text-lg font-semibold text-text">Order Summary</h2>

          <div className="mt-4 max-h-64 space-y-3 overflow-auto">
            {items.map((item) => (
              <div key={item._id} className="flex items-center gap-3">
                <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-surface-subtle">
                  {item.image && <img src={item.image} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1 text-xs">
                  <p className="line-clamp-1 font-medium text-text">{item.name}</p>
                  <p className="text-text-muted">Qty: {item.quantity}</p>
                </div>
                <span className="shrink-0 text-xs font-semibold text-text">₹{item.subtotal?.toLocaleString("en-IN")}</span>
              </div>
            ))}
          </div>

          <div className="mt-5 space-y-2.5 border-t border-border pt-4 text-sm">
            <div className="flex justify-between text-text-muted">
              <span>Subtotal</span>
              <span className="font-medium text-text">₹{cart.cartTotal?.toLocaleString("en-IN")}</span>
            </div>
            {cart.discountPrice > 0 && (
              <div className="flex justify-between text-success">
                <span>Discount</span>
                <span className="font-medium">−₹{cart.discountPrice?.toLocaleString("en-IN")}</span>
              </div>
            )}
            <div className="flex justify-between text-text-muted">
              <span>Shipping</span>
              <span className="font-medium text-text">{shippingPrice === 0 ? <span className="text-success">Free</span> : `₹${shippingPrice}`}</span>
            </div>
            <div className="border-t border-border pt-3">
              <div className="flex justify-between text-base font-semibold text-text">
                <span>Total</span>
                <span>₹{totalPrice?.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isBusy}
            className="mt-6 w-full rounded-lg bg-primary py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60"
          >
            {isBusy ? (
              <span className="inline-flex items-center gap-2">
                <LoaderCircle size={16} className="animate-spin" />
                {isPaymentProcessing ? "Processing Payment…" : "Placing Order…"}
              </span>
            ) : selectedPaymentMethod === "online" ? (
              `Pay Online • ₹${totalPrice?.toLocaleString("en-IN")}`
            ) : (
              `Place Order • ₹${totalPrice?.toLocaleString("en-IN")}`
            )}
          </button>
        </div>
      </form>
    </main>
  );
}

export default CheckoutPage;
