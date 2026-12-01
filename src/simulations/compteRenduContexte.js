// Contexte du tiroir « Mon compte rendu » (CompteRendu.jsx) : null hors d'un document enregistré dans le compte (l'outil garde alors « Dans mon rapport »).
import { createContext, useContext } from "react";
export const CtxCompteRendu = createContext(null);
export const useCompteRendu = () => useContext(CtxCompteRendu);
