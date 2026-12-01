import { Helmet } from "react-helmet";

/** Keeps service pages (sign-in, admin) out of search results. */
const NoIndex = () => (
  <Helmet>
    <meta name="robots" content="noindex, nofollow" />
  </Helmet>
);

export default NoIndex;
