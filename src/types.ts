export type CardData = {
  id: number;
  code: string;
  rating: number;
  desc: string;
  price: number;
  imgSrc: string;
};

export type CartItem = {
  id: number;
  price: number;
  imgSrc: string;
  quantity: number;
  code: string;
  rating: number;
  desc: string;
};
