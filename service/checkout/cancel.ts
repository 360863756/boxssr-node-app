import { ROUTER_MAP } from 'config';
import { RENDER_INTERFACE, renderDataInterface, renderInterface } from 'service/render';
import { RENDER_SITE_INTERFACE, renderSiteInterface } from 'service/render/site';
import { Inject, Service } from 'typedi';
import { NotFoundError } from 'routing-controllers';
import { REPO_HTTP_ORDER_INTERFACE, repoOrderInterface } from '../../infrastructure/http/orderRepo';

export const CHECKOUT_CANCEL_INTERFACE = 'checkoutCancelInterface';

export interface checkoutCancelInterface {
    render(orderToken: string): Promise<string>;
}

@Service(CHECKOUT_CANCEL_INTERFACE)
export class CheckoutCancel implements checkoutCancelInterface {
    @Inject(RENDER_INTERFACE) private readonly templateRender: renderInterface;

    @Inject(RENDER_SITE_INTERFACE) private readonly site: renderSiteInterface;

    @Inject(REPO_HTTP_ORDER_INTERFACE) private readonly repo: repoOrderInterface;

    async render(orderToken: string): Promise<string> {
        const order = await this.repo.getOrder(orderToken);

        if (Reflect.ownKeys(order).length === 0) {
            throw new NotFoundError('order is not found');
        }
        const seoInfo = await this.site.getSeoMetaInfo();
        const siteSetting = await this.site.getSiteSettings();
        const siteID = await this.site.getSiteID();
        const uid = this.site.getUid();
        const currencyRate = await this.site.getSiteCurrency();

        const [checkoutsConfig, pageConfig, globalConfig] = await Promise.all([
            this.site.getPageConfig(ROUTER_MAP.CHECKOUT_INFORMATION),
            this.site.getPageConfig(ROUTER_MAP.THANK_YOU),
            this.site.getGlobalConfig(),
        ]);


        const customCode = await this.site.getCustomCode(ROUTER_MAP.THANK_YOU);
        const preRenderCode = this.templateRender.preRender(customCode, {});

        const thankyou = pageConfig?.datas?.find((item: any) => item.value === 'thankyou')?.data;
        const checkout = checkoutsConfig?.datas?.find((item: any) => item.value === 'checkout')?.data;

        const data: renderDataInterface = {
            order,
            seoInfo,
            siteID,
            uid,
            siteSetting,
            pageConfig: {
                thankyou,
                checkout,
            },
            globalSettings: globalConfig?.settings,
            currencyRate,
        };
        return this.templateRender.render(ROUTER_MAP.CHECKOUT_CANCEL, data, preRenderCode);
    }
}
