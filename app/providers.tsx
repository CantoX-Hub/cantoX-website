"use client";

import { useEffect, useState } from "react";
import { Provider } from "react-redux";
import { Toaster } from "react-hot-toast";
import ConfirmProvider from "@/app/component/common/ConfirmProvider";
import { makeStore } from "@/app/store/store";
import { hydrateOnboarding } from "@/app/store/onboardingSlice";
import { hydrateUser } from "@/app/store/authSlice";
import { api } from "@/app/services/api";
import { loadOnboardingDraft, saveOnboardingDraft, loadUser, saveUser } from "@/app/store/persist";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [store] = useState(makeStore);

  // Restore after mount so the first client render matches the server.
  useEffect(() => {
    store.dispatch(hydrateOnboarding(loadOnboardingDraft()));
    store.dispatch(hydrateUser(loadUser()));

    // Confirm the session with the backend (refreshes the access token if needed;
    // a failed refresh marks the user as a guest). The sign-in pages handle this
    // themselves, so skip them to avoid racing the magic-link / Google cookies.
    if (!window.location.pathname.startsWith("/auth/")) {
      store.dispatch(api.endpoints.getMe.initiate(undefined, { subscribe: false }));
    }

    let lastSaved = store.getState().onboarding;
    let lastUser = store.getState().auth.user;
    return store.subscribe(() => {
      const { onboarding, auth } = store.getState();
      if (onboarding !== lastSaved) {
        lastSaved = onboarding;
        saveOnboardingDraft(onboarding);
      }
      if (auth.user !== lastUser) {
        lastUser = auth.user;
        saveUser(auth.user);
      }
    });
  }, [store]);

  return (
    <Provider store={store}>
      <ConfirmProvider>{children}</ConfirmProvider>
      <Toaster
        position="top-center"
        toastOptions={{
          style: { fontSize: "14px", color: "#11151D" },
          success: { iconTheme: { primary: "#C99532", secondary: "#fff" } },
        }}
      />
    </Provider>
  );
}
