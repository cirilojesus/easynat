/** Opciones en píldoras, de las que se elige una */
export function Choices({ title, name, options, value, onChange }: { title: string; name: string; options: [id: string, text: string][]; value: string; onChange: (id: string) => void }) {
    return (
        <fieldset className="flex flex-wrap gap-1.5">
            <legend className="mb-1.5 text-sm font-medium">{title}</legend>
            {options.map(([id, text]) => (
                <label key={id} className="cursor-pointer rounded-full border border-border px-3 py-1 text-[13px] has-checked:border-brand has-checked:bg-brand has-checked:font-semibold has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand">
                    <input type="radio" name={name} value={id} checked={value === id} onChange={() => onChange(id)} className="sr-only" />{text}
                </label>
            ))}
        </fieldset>
    );
}
