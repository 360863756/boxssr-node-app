/* eslint-disable @typescript-eslint/no-unused-vars */
import { Token } from 'typedi';

export const enum ROUTER_MAP {
    HOME = '/',
    CATEGORY = '/categories/',
    PRODUCT = '/products/',
    CART = '/cart',
    CHECKOUT_INFORMATION = '/checkout/information',
    CHECKOUT_SHIPPING = '/checkout/shipping',
    CHECKOUT_PAYMENT = '/checkout/payment',
    THANK_YOU = '/thankyou',
    CHECKOUT_CANCEL = '/cancel',
    CHECKOUT_ERROR = '/checkout/error',
    SEARCH = '/search',
    ORDER_INFORMATION = '/orderinformation',
    CONTACT_CUSTOMER = '/contact-customer',
    COMBINATION = '/combination/',
    FAQ = '/faq',
    COOKIE = '/cookie',
    WARRANTY = '/warranty',
    PRIVACY = '/privacy',
    RETURN_POLICY = '/return-policy',
    CONTACT_US = '/contact-us',
    NOTFOUND = '/notfound',
    TERMS_OF_USE = '/terms-of-use',
    TERMS_PAYMENT = '/payment',
    INTELLECTUAL = '/intellectual',
    AUTH_LOGIN = '/auth/login',
    AUTH_PASSWORD_FORGET = '/auth/password/new',
    AUTH_PASSWORD_RESET = '/auth/password/edit',
    ACCOUNT = '/account',
};

export const ENUM_LANG = [
    {
        lang: 'en',
        code: 'en-US',
        name: 'English',
    },
    {
        lang: 'de',
        code: 'de-DE',
        name: 'Deutsch',
    },
    {
        lang: 'fr',
        code: 'fr-FR',
        name: 'Français',
    },
    {
        lang: 'es',
        code: 'es-ES',
        name: 'Español',
    },
    {
        lang: 'nl',
        code: 'nl-NL',
        name: 'Nederland',
    },
    {
        lang: 'pt',
        code: 'pt-PT',
        name: 'Português',
    },
    {
        lang: 'pl',
        code: 'pl-PL',
        name: 'Polski',
    },
    {
        lang: 'it',
        code: 'it-IT',
        name: 'Italiano',
    },
    {
        lang: 'sv',
        code: 'sv-SE',
        name: 'Svenska',
    },
];

// 域名
export const X_BIZCTX_DOMAIN = new Token('X_BIZCTX_DOMAIN');

// 语言
export const X_BIZCTX_LANGUAGE = new Token('X_BIZCTX_LANGUAGE');

// 模版
export const X_BIZCTX_LAYOUT = new Token('X_BIZCTX_LAYOUT');

// countryCode
export const X_BIZCTX_CC = new Token('X_BIZCTX_CC');

// countryName
export const X_BIZCTX_COUNTRY = new Token('X_BIZCTX_COUNTRY');

// province
export const X_BIZCTX_STATE = new Token('X_BIZCTX_STATE');

// city
export const X_BIZCTX_CITY = new Token('X_BIZCTX_CITY');

// currency
export const X_BIZCTX_CURRENCY = new Token('X_BIZCTX_CURRENCY');

// userid
export const X_BIZCTX_UID = new Token('x-bizctx-uid');

// UA
export const USER_AGENT = new Token('USER_AGENT');

// 全局headers
export const USER_HEADERS = new Token('USER_HEADERS');

// 原始链接
export const ORIGINAL_URL = new Token('ORIGINAL_URL');

// 用户cookie
export const USER_COOKIE = new Token('USER_COOKIE');

// 日志收集
export const REQUEST_ID = new Token('request_id');
export const SPAN_ID = new Token('span_id');



export const isDev = process.env.NODE_ENV === 'development';

// NODE BOX 静态服务器
const TEMPLATE_SERVER_ADDR = isDev ? 'http://localhost:12306' : process.env.ZJ_SERVICE_NODEBOXMB_ADDRESS;


export const TEMPLATE_SERVER = TEMPLATE_SERVER_ADDR;
