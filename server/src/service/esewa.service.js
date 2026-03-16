const crypto = require('crypto');
const { URLSearchParams } = require('url');

const DEFAULT_API_BASE = process.env.API_BASE_URL || 'http://127.0.0.1:8080/api/v1';

const esewaConfig = {
  merchantCode: process.env.ESEWA_MERCHANT_CODE || 'EPAYTEST',
  productCode: process.env.ESEWA_PRODUCT_CODE || 'EPAYTEST',
  secretKey: process.env.ESEWA_SECRET_KEY || '8gBm/:&EnhH.1/q(',
  signedFieldNames: (process.env.ESEWA_SIGNED_FIELDS || 'total_amount,transaction_uuid,product_code')
    .split(',')
    .map((field) => field.trim())
    .filter(Boolean),
  formUrl: process.env.ESEWA_FORM_URL || 'https://rc-epay.esewa.com.np/api/epay/main/v2/form',
  verifyUrl: process.env.ESEWA_VERIFY_URL || 'https://uat.esewa.com.np/epay/transrec',
  successUrl: process.env.ESEWA_SUCCESS_URL || `${DEFAULT_API_BASE}/order/esewa/success`,
  failureUrl: process.env.ESEWA_FAILURE_URL || `${DEFAULT_API_BASE}/order/esewa/failure`,
  customerSuccessRedirect: process.env.ESEWA_FE_SUCCESS_URL || '',
  customerFailureRedirect: process.env.ESEWA_FE_FAILURE_URL || '',
};

const formatAmount = (value = 0) => Number(value || 0).toFixed(2);

const buildSignedPayload = (fields, signedFieldNames, secretKey) => {
  if (!Array.isArray(signedFieldNames) || !signedFieldNames.length) {
    throw new Error('signedFieldNames must include at least one field');
  }
  const message = signedFieldNames
    .map((field) => `${field}=${fields[field] ?? ''}`)
    .join(',');
  return crypto.createHmac('sha256', secretKey).update(message).digest('base64');
};

const buildEsewaPayload = (order) => {
  if (!order || !order.orderCode) {
    return null;
  }

  const totalAmount = formatAmount(order.total);
  const taxAmount = formatAmount(order.vat);
  const baseAmount = formatAmount(Number(order.total || 0) - Number(order.vat || 0));

  const params = {
    amount: baseAmount,
    tax_amount: taxAmount,
    total_amount: totalAmount,
    transaction_uuid: order.orderCode,
    product_code: esewaConfig.productCode,
    product_service_charge: formatAmount(0),
    product_delivery_charge: formatAmount(0),
    success_url: esewaConfig.successUrl,
    failure_url: esewaConfig.failureUrl,
  };

  const signedFieldNames = esewaConfig.signedFieldNames.join(',');
  params.signed_field_names = signedFieldNames;
  params.signature = buildSignedPayload(params, esewaConfig.signedFieldNames, esewaConfig.secretKey);

  return {
    gatewayUrl: esewaConfig.formUrl,
    params,
  };
};

const verifyEsewaTransaction = async ({ amt, refId, pid }) => {
  const payload = new URLSearchParams();
  payload.append('amt', String(amt));
  payload.append('rid', String(refId));
  payload.append('pid', String(pid));
  payload.append('scd', esewaConfig.merchantCode);

  const fetchFn = global.fetch || globalThis.fetch;
  if (typeof fetchFn !== 'function') {
    throw new Error('Fetch API is not available in this environment');
  }
  const response = await fetchFn(esewaConfig.verifyUrl, {
    method: 'POST',
    body: payload,
  });
  const text = (await response.text()).trim().toLowerCase();
  if (!text.includes('success')) {
    const error = new Error('Unable to verify eSewa transaction.');
    error.code = 400;
    error.status = 'ESEWA_VERIFICATION_FAILED';
    throw error;
  }
  return true;
};

module.exports = { buildEsewaPayload, verifyEsewaTransaction, esewaConfig };
