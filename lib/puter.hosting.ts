export const getOrCreateHostingConfig = async (): Promise<HostingConfig | null> => {
    return { subdomain: "local" };
};

export const uploadImageToHosting = async ({
    url,
}: StoreHostedImageParams): Promise<HostedAsset | null> => {
    if (!url) return null;
    return { url };
};
