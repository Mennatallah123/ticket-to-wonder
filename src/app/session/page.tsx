import { Suspense } from "react";
import SessionClient from "./SessionClient";

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="center">
          <div className="spinner" />
        </div>
      }
    >
      <SessionClient />
    </Suspense>
  );
}
