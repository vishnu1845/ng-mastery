export interface ShippingOption {
  id: 'standard' | 'express' | 'drone';
  label: string;
}

export type Country = 'India' | 'USA' | 'Japan';

/** The delivery options each country offers. "standard" is everywhere, "express" is not. */
export const SHIPPING: Record<Country, ShippingOption[]> = {
  India: [
    { id: 'standard', label: 'Standard, 5 days' },
    { id: 'express', label: 'Express, 1 day' },
  ],
  USA: [
    { id: 'standard', label: 'Standard, 7 days' },
    { id: 'express', label: 'Express, 2 days' },
  ],
  Japan: [
    { id: 'standard', label: 'Standard, 4 days' },
    { id: 'drone', label: 'Drone, same day' },
  ],
};

export const COUNTRIES = Object.keys(SHIPPING) as Country[];
