// 배포 확인용 임시 첫 화면. 홈 화면(F5)을 만들 때 교체한다.
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
      <h1 className="text-2xl font-bold">독서 기록</h1>
      <p className="text-muted-foreground">준비 중이에요. 곧 만나요!</p>
    </main>
  );
}
