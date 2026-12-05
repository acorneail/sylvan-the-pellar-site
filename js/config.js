/* Site configuration for Sylvan the Pellar.
 * Edit this file to set PayPal and shipping. No other files need to change
 * for those values.
 */

window.SYLVAN_CONFIG = {
  /* PayPal account that receives checkout payments (Website Payments Standard). */
  PAYPAL_BUSINESS: ""  // set to your PayPal business email,

  CURRENCY_CODE: "USD",

  /* Flat shipping amount in USD sent to PayPal as handling_cart.
   * TODO: set this if you want a flat shipping charge on every order
   * (for example, 6.00). Leave at 0 to send no shipping field; tax and
   * shipping can also be configured in the PayPal account itself.
   */
  SHIPPING_FLAT: 0,

  PAYPAL_ACTION: "https://www.paypal.com/cgi-bin/webscr",
};
