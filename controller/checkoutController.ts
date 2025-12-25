import { BodyParam, Controller, Get, Param, Post, QueryParam } from 'routing-controllers';
import { CHECKOUT_CANCEL_INTERFACE, checkoutCancelInterface } from 'service/checkout/cancel';
import { CHECKOUT_INTERFACE, checkoutInterface } from 'service/checkout/checkout';
import { CHECKOUT_ERROR_INTERFACE, checkoutErrorInterface } from 'service/checkout/error';
import { THANK_YOU_INTERFACE, thankyouInterface } from 'service/checkout/thankyou';
import { pageParams } from 'service/render/site';
import { Inject, Service } from 'typedi';

@Controller()
@Service()
export class CheckoutController {
    @Inject(CHECKOUT_INTERFACE) private readonly checkoutRender: checkoutInterface;

    @Inject(CHECKOUT_CANCEL_INTERFACE) private readonly cancelRender: checkoutCancelInterface;

    @Inject(CHECKOUT_ERROR_INTERFACE) private readonly errorRender: checkoutErrorInterface;

    @Inject(THANK_YOU_INTERFACE) private readonly thankyouRender: thankyouInterface;

    // checkout页面
    @Get('/:siteID/checkouts/:code')
    get(
        @QueryParam('step') step: string,
            @Param('code') orderToken: string,
    ): Promise<string> {
        return this.checkoutRender.render(step, orderToken);
    }

    // checkout页面预览
    @Post('/:siteID/checkouts/:code')
    preview(
        @BodyParam('config') config: pageParams,
    ): Promise<string> {
        return this.checkoutRender.preview(config);
    }

    // cancel页面
    @Get('/:siteID/checkouts/:code/cancel')
    getCancel(
        @Param('code') orderToken: string,
    ): Promise<string> {
        return this.cancelRender.render(orderToken);
    }

    // checkout/error页面
    @Get('/:siteID/checkouts/:code/error')
    getError(
        @Param('code') orderToken: string,
    ): Promise<string> {
        return this.errorRender.render(orderToken);
    }

    // checkout/thankyou页面
    @Get('/:siteID/checkouts/:code/thank_you')
    getThankyou(
        @Param('code') code: string,
    ): Promise<string> {
        return this.thankyouRender.render(code);
    }

    // checkout页面预览
    @Post('/:siteID/checkouts/:code/thank_you')
    thankPreview(
        @BodyParam('config') config: pageParams,
            @Param('code') orderToken: string,
    ): Promise<string> {
        return this.thankyouRender.preview(config, orderToken);
    }
}
