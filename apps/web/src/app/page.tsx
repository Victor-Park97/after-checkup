import { AppShell, PageHeader, Text } from "@bodylog/ui";
import Link from "next/link";
import { MENU } from "@/components/menu";

export default function Home() {
  return (
    <AppShell as={Link} brand={{ href: "/", label: "바디로그" }} menu={MENU} footer="화면에 나오는 인물과 검진 결과는 모두 가상이에요">
      <PageHeader title="바디로그" description="건강검진 결과를 읽고, 다음에 할 일을 확인하는 서비스를 만들고 있습니다." />
      <Text variant="caption">준비되는 화면부터 하나씩 엽니다.</Text>
    </AppShell>
  );
}
