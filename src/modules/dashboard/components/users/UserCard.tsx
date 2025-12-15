export default function UserCard({ name }: { name: string }) {
  return (
    <div className="p-2 border rounded mb-2">
      {name}
    </div>
  );
}
