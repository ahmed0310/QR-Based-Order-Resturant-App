import { createContext, useContext } from 'react';

export const CustomerContext = createContext(null);

/** Session (shop/table/menu), cart and this device's orders for the scanned table. */
export const useCustomer = () => useContext(CustomerContext);
