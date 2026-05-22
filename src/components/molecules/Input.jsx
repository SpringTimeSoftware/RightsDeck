export function Input(props) {
  return <input {...props} className={`border-white p-2 w-full rounded ${props.className}`} />;
}
