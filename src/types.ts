export interface Coin {
  id: number;
  name: string;
  year: string;
  country: string;
  denomination: string;
  estimatedValue: string;
  description: string;
  imageUrl: string;
  dateAdded: string;
}

export interface GeminiCoinResponse {
  coins: Omit<Coin, 'id' | 'imageUrl' | 'dateAdded'>[];
}
