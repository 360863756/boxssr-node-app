import { ROUTER_MAP } from 'config';
import { REPO_HTTP_ORDER_INTERFACE, repoOrderInterface } from 'infrastructure/http/orderRepo';
import { NotFoundError } from 'routing-controllers';
import { RENDER_USER_LOCATION_INTERFACE, RenderUserLocationInterface } from 'service/render/userLocation';
import { RENDER_INTERFACE, renderDataInterface, renderInterface } from 'service/render';
import {  RENDER_SITE_INTERFACE, pageParams, renderSiteInterface } from 'service/render/site';
import {pick, size} from 'lodash';
import { Inject, Service } from 'typedi';
import mock from 'config/mock';

export const CHECKOUT_INTERFACE = 'checkoutInterface';

export interface checkoutInterface {
    render(step: string, orderToken?: string): Promise<string>;
    preview(config: pageParams): Promise<string>;
}

const STEP_MAP = {
    INFORMATION: 'contact_information',
    SHIPPING: 'shipping_method',
    PAYMENT: 'payment_method',
};

const payChannel = ['paypal', 'stripe', 'airwallex', 'camelpay'];

@Service(CHECKOUT_INTERFACE)
export class Checkout implements checkoutInterface {
    @Inject(RENDER_INTERFACE) private readonly templateRender: renderInterface;

    @Inject(REPO_HTTP_ORDER_INTERFACE) private readonly orderRepo: repoOrderInterface;

    @Inject(RENDER_USER_LOCATION_INTERFACE) private readonly userLocation: RenderUserLocationInterface;

    @Inject(RENDER_SITE_INTERFACE) private readonly site: renderSiteInterface;

    private async informationRender(orderToken?: string) {
        if (!orderToken) {
            throw new NotFoundError();
        }

        const [ pageConfig, globalConfig ] = await Promise.all([
            this.site.getPageConfig(ROUTER_MAP.CHECKOUT_INFORMATION),
            this.site.getGlobalConfig()
        ]);

        const [ siteID ] = await Promise.all([
            this.site.getSiteID(),
        ]);

        const { Order } = await this.orderRepo.getOrder(orderToken);

        const [ 
            seoInfo,
        ] = await Promise.all([
            this.site.getSeoMetaInfo(),
        ]);

        const undeliverableZones = await this.site.getUndeliverableZones();
        const currencyRate = await this.site.getSpecialCurrency(Order.Currency ?? 'USD');

        const cityName = this.userLocation.getCityName();
        const countryCode = this.userLocation.getCountryCode();
        const countryName = this.userLocation.getCountryName();
        const stateName = this.userLocation.getStateName();

        const data: renderDataInterface = {
            siteID,
            pageConfig,
            globalConfig,
            currencyRate,
            seoInfo,
            order: Order,
            undeliverableZones,
            cityName,
            countryCode,
            countryName,
            stateName
        };

        const customCode = await this.site.getCustomCode(ROUTER_MAP.CHECKOUT_INFORMATION);
        const preRenderCode = this.templateRender.preRender(customCode, {Order});
        return this.templateRender.render(ROUTER_MAP.CHECKOUT_INFORMATION, data, preRenderCode);
    }

    private async shippingRender(orderToken?: string) {
        if (!orderToken) {
            throw new NotFoundError();
        }


        const [ pageConfig, globalConfig ] = await Promise.all([
            this.site.getPageConfig(ROUTER_MAP.CHECKOUT_INFORMATION),
            this.site.getGlobalConfig()
        ]);

        const [ siteID ] = await Promise.all([
            this.site.getSiteID(),
        ]);

        const {Order, Deliveries, Multi} = await this.orderRepo.getOrder(orderToken);

        const [ 
            seoInfo,
        ] = await Promise.all([
            this.site.getSeoMetaInfo(),
        ]);

        const undeliverableZones = await this.site.getUndeliverableZones();
        const currencyRate = await this.site.getSpecialCurrency(Order.Currency);

        const cityName = this.userLocation.getCityName();
        const countryCode = this.userLocation.getCountryCode();
        const countryName = this.userLocation.getCountryName();
        const stateName = this.userLocation.getStateName();
        
        const supportPayMethodSize = size(pick(Multi, payChannel));

        const data: renderDataInterface = {
            siteID,
            pageConfig,
            globalConfig,
            currencyRate,
            seoInfo,
            order: Order,
            deliveries: Deliveries,
            undeliverableZones,
            cityName,
            countryCode,
            countryName,
            stateName,
            payDomain: Multi,
            isPay: supportPayMethodSize > 0
        };

        const customCode = await this.site.getCustomCode(ROUTER_MAP.CHECKOUT_SHIPPING);
        const preRenderCode = this.templateRender.preRender(customCode, { Order });
        return this.templateRender.render(ROUTER_MAP.CHECKOUT_SHIPPING, data, preRenderCode);
    }


    private async paymentRender(orderToken?: string) {
        if (!orderToken) {
            throw new NotFoundError();
        }

        const [ pageConfig, globalConfig ] = await Promise.all([
            this.site.getPageConfig(ROUTER_MAP.CHECKOUT_INFORMATION),
            this.site.getGlobalConfig()
        ]);

        const [ siteID ] = await Promise.all([
            this.site.getSiteID(),
        ]);

        const {Order, Multi} = await this.orderRepo.getOrder(orderToken);

        const [ 
            seoInfo,
        ] = await Promise.all([
            this.site.getSeoMetaInfo(),
        ]);

        const currencyRate = await this.site.getSpecialCurrency(Order.Currency);

        const cityName = this.userLocation.getCityName();
        const countryCode = this.userLocation.getCountryCode();
        const countryName = this.userLocation.getCountryName();
        const stateName = this.userLocation.getStateName();

        const supportPayMethodSize = size(pick(Multi, payChannel));

        const data: renderDataInterface = {
            siteID,
            pageConfig,
            globalConfig,
            currencyRate,
            seoInfo,
            order: Order,
            cityName,
            countryCode,
            countryName,
            stateName,
            payDomain: Multi,
            isPay: supportPayMethodSize > 0
        };

        const customCode = await this.site.getCustomCode(ROUTER_MAP.CHECKOUT_PAYMENT);
        const preRenderCode = this.templateRender.preRender(customCode, { Order });
        return this.templateRender.render(ROUTER_MAP.CHECKOUT_PAYMENT, data, preRenderCode);
    }

    render(step: string, orderToken?: string): Promise<string> {
        switch (step) {
            case STEP_MAP.INFORMATION: 
                return this.informationRender(orderToken);
            case STEP_MAP.SHIPPING: 
                return this.shippingRender(orderToken);
            case STEP_MAP.PAYMENT: 
                return this.paymentRender(orderToken);
            default:
                return this.informationRender(orderToken);
        }
    }

    async preview(config: pageParams): Promise<string> {
        const { globalConfig, pageConfig } = config;

        const [ siteID ] = await Promise.all([
            this.site.getSiteID(),
        ]);

        const { order } = mock;

        const [ 
            seoInfo,
        ] = await Promise.all([
            this.site.getSeoMetaInfo(),
        ]);

        const undeliverableZones = await this.site.getUndeliverableZones();
        const currencyRate = await this.site.getSpecialCurrency(order.Currency ?? 'USD');

        const cityName = this.userLocation.getCityName();
        const countryCode = this.userLocation.getCountryCode();
        const countryName = this.userLocation.getCountryName();
        const stateName = this.userLocation.getStateName();

        const data: renderDataInterface = {
            siteID,
            pageConfig,
            globalConfig,
            currencyRate,
            seoInfo,
            order,
            undeliverableZones,
            cityName,
            countryCode,
            countryName,
            stateName
        };

        return this.templateRender.render(ROUTER_MAP.CHECKOUT_INFORMATION, data);
    }
}
