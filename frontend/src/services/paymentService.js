import api from './api';

export const paymentService = {
  // Step 1: Create a Razorpay order on our backend
  async createRazorpayOrder({ amount, items }) {
    const res = await api.post('/payments/create-razorpay-order', { amount, items });
    return res.data;
  },

  // Step 2: Verify payment on our backend after Razorpay modal closes
  async verifyPayment(payload) {
    const res = await api.post('/payments/verify', payload);
    return res.data;
  },

  // Dynamically load the Razorpay checkout script
  loadScript() {
    return new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload  = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  },

  /**
   * Opens the Razorpay payment modal.
   * Returns a Promise that resolves with the payment response or rejects on failure/dismiss.
   */
  openCheckout({ razorpayOrderId, amount, currency, keyId, user, onSuccess, onFailure }) {
    const options = {
      key:         keyId,
      amount,                        // in paise
      currency,
      name:        'DRAPE',
      description: 'Clothing Purchase',
      image:       '',               // add your logo URL here if you want
      order_id:    razorpayOrderId,
      prefill: {
        name:    user?.name  || '',
        email:   user?.email || '',
        contact: '',
      },
      theme: { color: '#1c1917' },   // stone-900 — matches the site

      handler: (response) => {
        // Called when payment is successful
        onSuccess(response);
      },
      modal: {
        ondismiss: () => {
          onFailure(new Error('Payment cancelled by user'));
        },
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', (response) => {
      onFailure(new Error(response.error?.description || 'Payment failed'));
    });
    rzp.open();
  },
};
