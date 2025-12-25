import { Controller, Get, Param } from 'routing-controllers';
import { ORDER_INTERFACE, orderInterface } from 'service/order';
import { Inject, Service } from 'typedi';

@Controller()
@Service()
export class OrderController {
    @Inject(ORDER_INTERFACE) private readonly orderRender: orderInterface;

    // orderDetail页面
    @Get('/:shopid/orders/:code')
    get(
        @Param('code') orderToken: string
    ): Promise<string> {
        return this.orderRender.render(orderToken);
    }
}
