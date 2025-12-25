import { BodyParam, Controller, Get, Post, QueryParam } from 'routing-controllers';
import { PRODUCT_INTERFACE, productInterface } from 'service/product';
import { pageParams } from 'service/render/site';
import { Inject, Service } from 'typedi';

@Controller()
@Service()
export class ProductController {
    @Inject(PRODUCT_INTERFACE) private readonly render: productInterface;

    @Get('/products/:slug')
    getProduct(
        @QueryParam('productid') id?: string,
            @QueryParam('variation') variation?: string
    ): Promise<string> {
        return this.render.productRender(Number(id), Number(variation));
    }

    @Post('/products/:slug')
    postProduct(
        @BodyParam('config') config: pageParams,
    ): Promise<string> {
        return this.render.productPreview(config);
    }

    @Get('/combination/:slug')
    getCombinationProduct(
        @QueryParam('combination_id') combinationID?: string,
            @QueryParam('product_id') productID?: string
    ): Promise<string> {
        return this.render.combinationProductRender(Number(combinationID), Number(productID));
    }

    @Post('/combination/')
    postCombinationProduct(
        @BodyParam('config') config: pageParams,
    ): Promise<string> {
        return this.render.combinationProductPreview(config);
    }
}
