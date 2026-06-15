// Auth integration placeholder — no external dependency required
export const auth = {
  signInWithOAuth: async (_provider: string, _opts?: { redirect_uri?: string }) => {
    return { error: new Error("OAuth não configurado") };
  },
};
