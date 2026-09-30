async function getHealth() {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/health`, {
    cache: 'no-store',
  });
  if (!response.ok) throw new Error('Could not reach the API');
  return response.json();
}

export default async function Home() {
  const health = await getHealth();

  return (
    <main>
      <h1>API Status</h1>
      <pre>{JSON.stringify(health, null, 2)}</pre>
    </main>
  );
}