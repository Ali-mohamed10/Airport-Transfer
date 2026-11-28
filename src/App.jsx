import SEO from "./components/seo/SEO";
import ScrollToTop from "./components/common/ScrollToTop";
import AppRoutes from "./routes/AppRoutes";
import { useSEO } from "./hooks/useSEO";
import { useDisableContextMenu } from "./hooks/useDisableContextMenu";
import { useContentProtection } from "./hooks/useContentProtection";

const App = () => {
  const seoData = useSEO();
  useDisableContextMenu();
  useContentProtection();

  return (
    <>
      <SEO
        title={seoData.title}
        description={seoData.description}
        keywords={seoData.keywords}
      />
      <ScrollToTop />
      <AppRoutes />
    </>
  );
};

export default App;
