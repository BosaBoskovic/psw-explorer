import { Money } from './money.model';

export interface OrderItem {
  id: number;
  shoppingCartId: number;
  tourId: number;
  tourName: string;
  price: Money;
  authorId: number;
}