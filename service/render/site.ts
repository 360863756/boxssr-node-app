import {
    ENUM_LANG,
    ROUTER_MAP,
    X_BIZCTX_CURRENCY,
    X_BIZCTX_DOMAIN,
    X_BIZCTX_LANGUAGE,
    USER_AGENT,
    X_BIZCTX_UID,
} from 'config';
import { TextDecoder } from 'util';
import cache from '@vendor/cache';
import { logger } from '@vendor/logger';
import {
    CurrencyRate,
    REPO_HTTP_SITE_INTERFACE,
    repoSiteInterface,
    siteMultiPayDomainInterface,
    siteSettingInterface,
    Submenu,
    Zone,
} from 'infrastructure/http/siteRepo';
import Container, { Inject, Service } from 'typedi';

export const RENDER_SITE_INTERFACE = 'renderSiteInterface';

type SiteTypes = 'A' | 'B' | 'C'

interface configInterface {
    [key: string]: any | undefined;
}

export interface pageConfigInterface {
    [key: string]: configInterface[];
}

export interface pageParams {
    pageConfig?: pageConfigInterface;
    globalConfig?: pageConfigInterface;

    [key: string]: any;
}


interface Language {
    name: string;
    code: string;
    lang: string;
}

interface seoInfo {
    Title: string;
    Keywords: string;
    Description: string;
    ShareImg: string;
}

interface LanguageArray<T> {
    [index: number]: T;
}

export interface renderSiteInterface {
    getCurrentLanguage(): string; // 获取当前语言
    isIE(): boolean; // 判断是否是IE
    getSiteID(): Promise<string>; // 获取用户访问页面标识
    getSupportCurrency(): Promise<CurrencyRate[]>; // 获取支持货币
    getSupportLanguage(): Promise<string[]>; // 获取支持语言
    getAllLanguage(): LanguageArray<Language>; // 获取支持语言
    getLandingCouponTime(): Promise<number>; // 获取弹窗优惠券时间
    getLandingCouponEnabled(): Promise<boolean>; // 是否开启弹窗优惠券
    getCommentEnabled(): Promise<boolean>; // 是否开启评论
    isCanBuy(): Promise<boolean>; // 炮灰品商品是否支持购买
    getSiteType(): Promise<SiteTypes>; // 获取站点类型
    getSiteSettings(): Promise<siteSettingInterface>; // 获取站点设置
    getGlobalConfig(): Promise<configInterface>; // 获取全局配置
    getPageConfig(url: ROUTER_MAP): Promise<pageConfigInterface>; // 获取页面配置
    getHeaderConfig(): Promise<configInterface>; // 获取页眉配置
    getFooterConfig(): Promise<configInterface>; // 获取页脚配置
    getFullDomain(): string; // 获取当前域名
    getUndeliverableZones(): Promise<Zone[]>; // 获取不可配送国家
    getCustomCode(url: string): Promise<string>;

    getSubmenuList(MenuID: number): Promise<Submenu[]>;
    getSiteCurrency(): Promise<CurrencyRate>
    getSpecialCurrency(currency: string): Promise<CurrencyRate>
    getSeoMetaInfo(): Promise<seoInfo>
    getCoupon(): Promise<any>
    getGlobalSave(): Promise<any>
    isMultiCurrency(): Promise<boolean>; // 是否开启多货币
    isMultiLanguage(): Promise<boolean>; // 是否开启多语言
    getUid(): string; // 获取用户uid
}

@Service(RENDER_SITE_INTERFACE)
export class RenderSite implements renderSiteInterface {

    @Inject(REPO_HTTP_SITE_INTERFACE) private readonly siteRepo: repoSiteInterface;


    async getCoupon(): Promise<any> {
        return this.siteRepo.getCoupon();
    }

    async getGlobalSave(): Promise<any> {
        const coupon = await this.siteRepo.getGlobalSave();

        return coupon;
    }

    async getSpecialCurrency(currency: string): Promise<CurrencyRate> {
        const cacheKey = `${Container.get(X_BIZCTX_DOMAIN)}_${currency}_currency`;
        let currencyRate: CurrencyRate;

        if (cache.get(cacheKey)) {
            currencyRate = cache.get<CurrencyRate>(cacheKey) || {};
        } else {
            const currencyList = await this.getSupportCurrency();
            [currencyRate] = currencyList.filter(item => item.Value === currency);

            cache.set(cacheKey, currencyRate, 10);
        }

        return currencyRate;
    }


    async getSiteCurrency(): Promise<CurrencyRate> {
        const currency = Container.get<string>(X_BIZCTX_CURRENCY) ?? 'USD';
        const cacheKey = `${Container.get(X_BIZCTX_DOMAIN)}_${currency}_currency`;

        let currencyRate: CurrencyRate;

        if (cache.get(cacheKey)) {
            currencyRate = cache.get<CurrencyRate>(cacheKey) || {};
        } else {
            const currencyList = await this.getSupportCurrency();
            [currencyRate] = currencyList.filter(item => item.Value === currency);

            // settings信息缓存1h
            cache.set(cacheKey, currencyRate, 3600);
        }

        return currencyRate;
    }

    getCurrentLanguage(): string {
        return Container.get<string>(X_BIZCTX_LANGUAGE) ?? 'en';
    }

    async getSubmenuList(MenuID: number): Promise<Submenu[]> {
        const cacheKey = `${Container.get(X_BIZCTX_DOMAIN)}_${MenuID}_submenu_list`;

        let submenus: Submenu[];
        if (cache.get(cacheKey)) {
            submenus = cache.get<Submenu[]>(cacheKey) ?? [];
        } else {
            const res = await this.siteRepo.getListSubmenu(MenuID);
            submenus = res.Items ?? [];

            cache.set(cacheKey, submenus, 10);
        }

        return submenus;
    }

    async getCustomCode(url: string): Promise<string> {
        const customCode = await this.siteRepo.getCustomCode(url);

        return customCode ?? '';
    }

    async getCommentEnabled(): Promise<boolean> {
        const setting = await this.getSiteSettings();

        return setting?.EnableComment ?? false;
    }

    async getSeoMetaInfo(): Promise<seoInfo> {
        const setting = await this.getSiteSettings();

        return {
            Title: setting?.Title ?? '',
            Keywords: setting?.Keywords ?? '',
            Description: setting?.Description ?? '',
            ShareImg: setting?.ShareImg ?? '',
        };
    }


    async getSiteID(): Promise<string> {
        const setting = await this.getSiteSettings();

        return setting?.SiteID ?? '';
    }

    async getSupportCurrency(): Promise<CurrencyRate[]> {
        const setting = await this.getSiteSettings();

        return setting?.SupportCurrency ?? [];
    }

    async getSupportLanguage(): Promise<string[]> {
        const setting = await this.getSiteSettings();

        return setting?.SupportLang ?? [];
    }

    getAllLanguage(): LanguageArray<Language> {
        return ENUM_LANG;
    }

    async getLandingCouponTime(): Promise<number> {
        const setting = await this.getSiteSettings();

        return setting?.LandingCouponTime ?? 0;
    }

    async getLandingCouponEnabled(): Promise<boolean> {
        const setting = await this.getSiteSettings();

        return setting?.LandingCoupon ?? false;
    }

    async isMultiCurrency(): Promise<boolean> {
        const setting = await this.getSiteSettings();

        return setting?.MultiCurrency ?? false;
    }

    async isMultiLanguage(): Promise<boolean> {
        const setting = await this.getSiteSettings();

        return setting?.MultiLanguage ?? false;
    }

    async isCanBuy(): Promise<boolean> {
        const setting = await this.getSiteSettings();

        return setting?.CanBuy ?? false;
    }

    async getSiteType(): Promise<SiteTypes> {
        const setting = await this.getSiteSettings();

        return setting.SiteType as SiteTypes ?? 'A';
    }

    async getSiteSettings(): Promise<siteSettingInterface> {
        const cacheKey = `${Container.get(X_BIZCTX_DOMAIN)}_site_settings`;
        let setting: siteSettingInterface;

        if (cache.get(cacheKey)) {
            setting = cache.get<siteSettingInterface>(cacheKey) || {};
        } else {
            setting = await this.siteRepo.getSetting();
            // settings信息缓存10s
            cache.set(cacheKey, setting, 10);
        }

        return setting;
    }

    async getUndeliverableZones(): Promise<Zone[]> {
        const cacheKey = `${Container.get(X_BIZCTX_DOMAIN)}_undeliverable_zones`;
        let zones = [];

        if (cache.get(cacheKey)) {
            zones = cache.get<Zone[]>(cacheKey) || [];
        } else {
            zones = await this.siteRepo.getUndeliverableZones();
            cache.set(cacheKey, zones, 10);
        }

        return zones;
    }

    private configDeserialize(bytes: any): configInterface {
        if (bytes.length === 0) {
            return {};
        }

        const decoder = new TextDecoder();
        const result = decoder.decode(bytes);

        try {
            const config = JSON.parse(result);
            return config;
        } catch (e) {
            logger.error(`configDeserialize Error: ${result} is not JSON`);
            return {};
        }
    }

    private async getPageParams(url: ROUTER_MAP): Promise<pageParams> {
        const cacheKey = `${Container.get(X_BIZCTX_DOMAIN)}_${Container.get(X_BIZCTX_LANGUAGE)}_${url}_page_params`;

        let config;
        if (cache.get(cacheKey)) {
            config = cache.get<pageParams>(cacheKey) ?? {};
        } else {
            config = await this.siteRepo.getPageConfig(url);
            cache.set(cacheKey, config, 10);
        }

        return config;
    }

    async getGlobalConfig(): Promise<configInterface> {
        const pageConfig = await this.getPageParams(ROUTER_MAP.HOME);
        return pageConfig.globalConfig ?? {};
    }

    async getPageConfig(url: ROUTER_MAP): Promise<pageConfigInterface> {
        const pageConfig = await this.getPageParams(url);
        return pageConfig.pageConfig ?? {};
    }

    async getHeaderConfig(): Promise<configInterface> {
        const homeConfig = await this.getPageConfig(ROUTER_MAP.HOME);
        const headerConfig = homeConfig?.datas?.find((item: any) => item.value === 'header');

        return headerConfig ?? {};
    }

    async getFooterConfig(): Promise<configInterface> {
        const homeConfig = await this.getPageConfig(ROUTER_MAP.HOME);
        const footerConfig = homeConfig?.datas?.find((item: any) => item.value === 'footer');
        if (footerConfig) {
            const toolsSettings = footerConfig?.data?.tools_settings || [];
            const tasks = toolsSettings?.map(async (item: any) => {
                //  不处理 前端页面处理
                // if (item?.value === 'menu') {
                //     return new Promise(resolve => {
                //         this.getSubmenuList(item?.data?.menu?.ID).then(submitList => {
                //             item.data.menu = submitList;
                //             resolve(item);
                //         });
                //     });
                // }

                await Promise.resolve();
                return item;
            });
            const newToolsSettings = await Promise.all(tasks);
            footerConfig.data.tools_settings = newToolsSettings;
        }
        return footerConfig ?? {};
    }

    getFullDomain(): string {
        return Container.get<string>(X_BIZCTX_DOMAIN) ?? '';
    }

    isIE(): boolean {
        const userAgent = Container.get<string>(USER_AGENT);
        if (!userAgent) return false;

        const isIE = (userAgent.indexOf('compatible') > -1 && userAgent.indexOf('MSIE') > -1) ||
      (userAgent.indexOf('Trident') > -1 && userAgent.indexOf('rv:11.0') > -1);

        return isIE;
    }

    getUid(): string {
        return Container.get<string>(X_BIZCTX_UID) ?? '';
    }
}
