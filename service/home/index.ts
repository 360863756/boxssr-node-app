import { ROUTER_MAP } from 'config';
import { RENDER_INTERFACE, renderDataInterface, renderInterface } from 'service/render';
import { Inject, Service } from 'typedi';
import { pageParams, RENDER_SITE_INTERFACE, renderSiteInterface } from 'service/render/site';
import { RENDER_USER_INTERFACE, renderUserInterface } from 'service/render/user';

export const HOME_INTERFACE = 'homeInterface';

export interface homeInterface {
    render(): Promise<string>;

    preview(config: pageParams): Promise<string>;
}

@Service(HOME_INTERFACE)
export class Home implements homeInterface {
    @Inject(RENDER_INTERFACE) private readonly templateRender: renderInterface;

    @Inject(RENDER_SITE_INTERFACE) private readonly site: renderSiteInterface;

    @Inject(RENDER_USER_INTERFACE) private readonly user: renderUserInterface;

    async render(): Promise<string> {

        const [pageConfig, globalConfig, headerConfig, footerConfig] = await Promise.all([
            this.site.getPageConfig(ROUTER_MAP.HOME),
            this.site.getGlobalConfig(),
            this.site.getHeaderConfig(),
            this.site.getFooterConfig(),
        ]);

        const userInfo = await this.user.getUserInfo();
        const currencyRate = await this.site.getSiteCurrency();
        const seoInfo = await this.site.getSeoMetaInfo();
        const currentLanguage = this.site.getCurrentLanguage();
        const isMultiLanguage = await this.site.isMultiLanguage();
        const supportLanguage = await this.site.getSupportLanguage();
        const isMultiCurrency = await this.site.isMultiCurrency();
        const siteID = await this.site.getSiteID();

        // 去除掉 pageConfig中 首尾的数据

        const data: renderDataInterface = {
            headerConfig,
            footerConfig,
            pageConfig,
            globalConfig,
            currencyRate,
            seoInfo,
            currentLanguage,
            isMultiLanguage,
            isMultiCurrency,
            current_user: '',
            supportLanguage,
            siteID,
            userInfo,
        };

        const customCode = await this.site.getCustomCode(ROUTER_MAP.CATEGORY);
        const preRenderCode = this.templateRender.preRender(customCode, {});


        return this.templateRender.render(ROUTER_MAP.HOME, data, preRenderCode);
    }

    async preview(config: pageParams): Promise<string> {
        const { globalConfig, pageConfig } = config;

        const currencyRate = await this.site.getSiteCurrency();
        const seoInfo = await this.site.getSeoMetaInfo();
        const currentLanguage = this.site.getCurrentLanguage();
        const isMultiLanguage = await this.site.isMultiLanguage();
        const supportLanguage = await this.site.getSupportLanguage();
        const isMultiCurrency = await this.site.isMultiCurrency();
        const userInfo = await this.user.getUserInfo();

        const data: renderDataInterface = {
            pageConfig,
            globalConfig,
            currencyRate,
            seoInfo,
            currentLanguage,
            isMultiLanguage,
            isMultiCurrency,
            current_user: '',
            supportLanguage,
            userInfo,
        };
        return this.templateRender.render(ROUTER_MAP.HOME, data);
    }
}
