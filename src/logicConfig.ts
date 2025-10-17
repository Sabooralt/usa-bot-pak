export const LOGIN_CONFIG = {
  LOGIN_URL: "https://atlasauth.b2clogin.com/f50ebcfb-eadd-41d8-9099-a7049d073f5c/b2c_1a_atoproduction_atlas_susi/oauth2/v2.0/authorize?client_id=607d08d6-b63b-4735-ad82-05dfcff7efa4&redirect_uri=https%3A%2F%2Fwww.usvisascheduling.com%2Fsignin-aad-b2c_1&response_type=code%20id_token&scope=openid&state=OpenIdConnect.AuthenticationProperties%3DC3IpswWRkE6lJjesMGx_8pJSLH1OVErdPBCAW6atiJObirh-TJ-ppLwdQOHJuqrI3Nwq9mD4yuBq83BoeNLEPdZBPvDaa8tmczJiTXtQOk6wXLSr_4vGPtQNxveuGAjKmn3O2ODUrYet_dYkLIrL_7B4R2vlD6dzjEY5U87qbc0L164gi0VrqMuynM4bG8hcMgsKzQ0tRY1hyJdKlmmEXTvfwTtP_GEYHSCj9L3F4gavuNfQMZPScFJS-NhMJIcsmzEhV0NUbOQ4OrldtgSQVJcBHpDdVVj1wCVo3buNTIQRkq6CPcp7eDwC4mUx06zQPJrBKNxqZmFKH-phKS1s8xjPvZJsVwB4tl2YL61imDY8uCnOZBzkwCvSPon1ID1kwhlodpkGFI8m6SCxsSVMXpcK1M3w1npJOLkiGSn-UyZBS1NqDYA5lA7TvdT2mNWE50CxNFRTt0lx4KS4B7cAjUyiPtq6S6uH_697iuPtV4kjidBDpABExnnEM-31Ifl23c189OKiP_hnbD5-0X5cDUh9XKnGPrOlwkILeHn7nEppYwJA22Xt50KPBAARZ7I0l4G-Nb6PyGICPMKFvaPGdV6N1GOMbTLoL95fjrHaDcA7ufUiYPwGVq7Ghyb03fW0&response_mode=form_post&nonce=638960507856374705.NThhOThmMDgtMjNhNi00OGFkLWE5NWYtY2Q5MDEwYWYxYjkxNWQ4Y2ExMzMtMTQ3OC00Y2RhLTkxMjMtMzI2MmY5ODg5NzBj&ui_locales=en-US&x-client-SKU=ID_NET472&x-client-ver=6.35.0.0",

  CREDENTIALS: {
    username: process.env.LOGIN_USERNAME || "TravelExperts1",
    password: process.env.LOGIN_PASSWORD || "Baloch123",
  },
  SECURITY_ANSWERS: {
    "mother_maiden_name": "latifa",
    "childhood_hero": "spider",
    "high_school": "city",
  },

  // Captcha API credentials
  CAPTCHA_API: {
    userid: process.env.CAPTCHA_USER || "mubarak.baloch21@gmail.com",
    apikey: process.env.CAPTCHA_KEY || "nMJIFcA6pXx0bDVCUXrB",
    url: "https://api.apitruecaptcha.org/one/gettext",
  },
  HEADLESS: process.env.HEADLESS === "true" || false,
  SLOW_MO: 100,
  NAVIGATION_TIMEOUT: 30000,
  SELECTOR_TIMEOUT: 10000,
  COOKIES_FILE: "cookies.json",
  ERROR_SCREENSHOT: "error",
};