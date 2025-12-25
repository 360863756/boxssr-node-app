import { Controller, Get } from 'routing-controllers';
import { CONTACT_CUSTOMER_INTERFACE, contactCustomerInterface } from 'service/contactCustomer';
import { Inject, Service } from 'typedi';

@Controller()
@Service()
export class ContactController {
    @Inject(CONTACT_CUSTOMER_INTERFACE) private readonly customerRender: contactCustomerInterface;

    @Get('/contact-customer')
    getCustomer(): Promise<string> {
        return this.customerRender.render();
    }
}
