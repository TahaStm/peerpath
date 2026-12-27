export default function Avatar({ person }) {
    const name = person.fullName || person.username;
    return person.avatar ? (
        <img src={person.avatar} alt="" className="w-11 h-11 shrink-0 rounded-xl object-cover bg-gray-100" />
    ) : (
        <div
            aria-hidden="true"
            className="w-11 h-11 shrink-0 rounded-xl bg-primary text-white flex items-center justify-center font-bold"
        >
            {name[0].toUpperCase()}
        </div>
    );
}
