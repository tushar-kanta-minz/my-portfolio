import { getPublicCmsPortfolio } from "@/lib/cms";
import { PortfolioClient } from "@/components/PortfolioClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const portfolioData = await getPublicCmsPortfolio();
  return <PortfolioClient initialData={portfolioData} />;
}
