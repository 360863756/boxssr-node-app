import {  Controller, Get } from 'routing-controllers';
import { CART_INTERFACE, cartInterface } from 'service/cart';
import { Inject, Service } from 'typedi';

@Controller()
@Service()
export class CartController {
    @Inject(CART_INTERFACE) private readonly render: cartInterface;

    @Get('/cart')
    get(): Promise<string> {
        return this.render.render();
    }

}
