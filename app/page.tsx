// app/users/page.tsx (or wherever your list is)
export const revalidate = 0; // This disables caching for this page

import { query } from '@/lib/db';
import Card from './components/Card';

export default async function Page() {
  const { rows } = await query('SELECT * FROM Projects');
  const { rows: cdnRows } = await query('SELECT * FROM cdns');
  console.log("Rows found:", rows.length); 

  if (rows.length === 0) return <p>No data found in table.</p>;

  return (
    <div className="container mx-auto flex flex-wrap gap-2 p-4">
     {rows.map((cdn: any) => (
        <Card key={cdn.id}  value1={`Project: ${cdn.name}`} value2={`ID: ${cdn.id}`} />
      ))}
        <Card value1="CDN Count" value2={`Total CDNs: ${cdnRows.length}`} />
    </div>
  );
}
