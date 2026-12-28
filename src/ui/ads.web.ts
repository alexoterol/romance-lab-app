/** En el navegador no hay anuncios: se usa para desarrollar y para las capturas. */
export const prepare = async (): Promise<void> => undefined;
export const showAd = async (): Promise<boolean> => false;
export const canChangeConsent = async (): Promise<boolean> => false;
export const changeConsent = async (): Promise<void> => undefined;
