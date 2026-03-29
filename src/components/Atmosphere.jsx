const sporeItems = Array.from({ length: 18 }, (_, index) => ({
  id: index,
  left: `${Math.random() * 100}%`,
  duration: `${14 + Math.random() * 16}s`,
  delay: `-${Math.random() * 24}s`,
  opacity: 0.18 + Math.random() * 0.38,
}))

function Atmosphere() {
  return (
    <>
      <div className="scanlines" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <div className="haze haze-left" aria-hidden="true" />
      <div className="haze haze-right" aria-hidden="true" />
      <div className="spores" aria-hidden="true">
        {sporeItems.map((spore) => (
          <span
            key={spore.id}
            style={{
              left: spore.left,
              animationDuration: spore.duration,
              animationDelay: spore.delay,
              opacity: spore.opacity,
            }}
          />
        ))}
      </div>
    </>
  )
}

export default Atmosphere
