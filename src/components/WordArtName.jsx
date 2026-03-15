export default function WordArtName({ user }) {
  if (!user) return null;

  const firstName = user.name.split(' ')[0];
  const letters   = firstName.split('');

  const COLORS = [
    '#a5b4fc','#67e8f9','#86efac','#fde68a',
    '#f9a8d4','#c4b5fd','#6ee7b7','#fca5a5',
  ];

  return (
    <div className="wordart-wrap">
      {/* Greeting line */}
      <p className="wordart-greeting">
        {user.avatar}&nbsp;
        {user.role === 'Clinician' ? 'Welcome, Doctor' : 'Hello,'}
      </p>

      {/* Big letter-by-letter word art name */}
      <div className="wordart-name" aria-label={user.name}>
        {letters.map((ch, i) => (
          <span
            key={i}
            className="wordart-letter"
            style={{
              '--color': COLORS[i % COLORS.length],
              '--delay': `${i * 0.07}s`,
              '--i': i,
            }}
          >
            {ch === ' ' ? '\u00A0' : ch}
          </span>
        ))}
      </div>

      {/* Last name smaller */}
      <p className="wordart-lastname">
        {user.name.split(' ').slice(1).join(' ')}
      </p>

      {/* Role badge */}
      <span className="wordart-role-badge">{user.role}</span>
    </div>
  );
}
