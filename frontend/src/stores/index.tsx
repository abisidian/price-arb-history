import {
  createContext,
  type PropsWithChildren,
  useContext
} from 'react';
import { priceDiffStore, PriceDiffStore } from './priceDiffStore';

interface StoreContextValue {
  priceDiffStore: PriceDiffStore;
}

const StoreContext = createContext<StoreContextValue>({
  priceDiffStore
});

export const StoreProvider = ({ children }: PropsWithChildren) => (
  <StoreContext.Provider value={{ priceDiffStore }}>
    {children}
  </StoreContext.Provider>
);

export const useStores = () => useContext(StoreContext);
export const usePriceDiffStore = () => useStores().priceDiffStore;
