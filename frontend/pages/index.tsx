import type { GetServerSideProps } from "next";

export const getServerSideProps: GetServerSideProps = async (context) => {
  return {
    redirect: {
      destination: "/dashboard/today",
      permanent: false, // Set to true if this should be a permanent redirect
    },
  };
};

// This component will not be rendered on the client-side because of the redirect.
export default function HomePage() {
  return null;
}