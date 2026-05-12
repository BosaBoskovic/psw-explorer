import { Money } from './money.model';
import { OrderItem } from './order-item.model';

export interface ShoppingCart {
  id: number;
  touristId: number;
  items: OrderItem[];
  totalPrice: Money;
}