import { ROUTER_MAP } from 'config';
import { BodyParam, Controller, Get,Post } from 'routing-controllers';
import { CUSTOMIZE_INTERFACE, customizeInterface } from 'service/customize';
import { pageParams } from 'service/render/site';
import { Inject, Service } from 'typedi';

@Controller()
@Service()
export class CustomizeController {
    @Inject(CUSTOMIZE_INTERFACE) private readonly render: customizeInterface;

    @Get('/cookie')
    getCookie(): Promise<string> {
        return this.render.render(ROUTER_MAP.COOKIE);
    }

    @Post('/cookie')
    postCookie(
        @BodyParam('config') config: pageParams
    ): Promise<string> {
        return this.render.preview(ROUTER_MAP.COOKIE, config);
    }

    @Get('/faq')
    getFaq(): Promise<string> {
        return this.render.render(ROUTER_MAP.FAQ);
    }

    @Post('/faq')
    postFaq(
        @BodyParam('config') config: pageParams
    ): Promise<string> {
        return this.render.preview(ROUTER_MAP.FAQ, config);
    }

    @Get('/warranty')
    getWarranty(): Promise<string> {
        return this.render.render(ROUTER_MAP.WARRANTY);
    }

    @Post('/warranty')
    postWarranty(@BodyParam('config') config: pageParams): Promise<string> {
        return this.render.preview(ROUTER_MAP.WARRANTY, config);
    }

    @Get('/privacy')
    getPrivacy(): Promise<string> {
        return this.render.render(ROUTER_MAP.PRIVACY);
    }

    @Post('/privacy')
    postPrivacy(@BodyParam('config') config: pageParams): Promise<string> {
        return this.render.preview(ROUTER_MAP.PRIVACY, config);
    }

    @Get('/return-policy')
    getReturnPolicy(): Promise<string> {
        return this.render.render(ROUTER_MAP.RETURN_POLICY);
    }

    @Post('/return-policy')
    postReturnPolicy(@BodyParam('config') config: pageParams): Promise<string> {
        return this.render.preview(ROUTER_MAP.RETURN_POLICY, config);
    }

    @Get('/contact-us')
    getContactUs(): Promise<string> {
        return this.render.render(ROUTER_MAP.CONTACT_US);
    }

    @Post('/contact-us')
    postContactUs(@BodyParam('config') config: pageParams): Promise<string> {
        return this.render.preview(ROUTER_MAP.CONTACT_US, config);
    }

    @Get('/notfound')
    getNotFound(): Promise<string> {
        return this.render.render(ROUTER_MAP.NOTFOUND);
    }

    @Post('/notfound')
    postNotFound(@BodyParam('config') config: pageParams): Promise<string> {
        return this.render.preview(ROUTER_MAP.NOTFOUND, config);
    }

    @Get('/terms-of-use')
    getTermsOfUse(): Promise<string> {
        return this.render.render(ROUTER_MAP.TERMS_OF_USE);
    }

    @Post('/terms-of-use')
    postTermsOfUse(@BodyParam('config') config: pageParams): Promise<string> {
        return this.render.preview(ROUTER_MAP.TERMS_OF_USE, config);
    }

    @Get('/payment')
    getPayment(): Promise<string> {
        return this.render.render(ROUTER_MAP.TERMS_PAYMENT);
    }

    @Post('/payment')
    postPayment(@BodyParam('config') config: pageParams): Promise<string> {
        return this.render.preview(ROUTER_MAP.TERMS_PAYMENT, config);
    }

    @Get('/intellectual')
    getIntellectual(): Promise<string> {
        return this.render.render(ROUTER_MAP.INTELLECTUAL);
    }

    @Post('/intellectual')
    postIntellectual(@BodyParam('config') config: pageParams): Promise<string> {
        return this.render.preview(ROUTER_MAP.INTELLECTUAL, config);
    }

}

