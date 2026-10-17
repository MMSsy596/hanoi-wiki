import { catalog } from "../data/catalog";
import { categories, categoryGroups, matchesCategory } from "../data/taxonomy";
import { href } from "./ui";

export function CategoryDirectory() {
  return (
    <section
      className="category-directory"
      aria-label="Danh mục ăn uống và đi chơi"
    >
      {categoryGroups.map((g) => (
        <div className={`panel ${g.color}`} key={g.id}>
          <h3>
            <a href={href(`chu-de/${g.id}`)}>
              {g.emoji} {g.name}
            </a>
          </h3>
          <p>{g.description}</p>
          <div className="category-links">
            {categories
              .filter((c) => c.group === g.id)
              .map((c) => {
                const count = catalog.filter(
                  (e) =>
                    e.kind === "venue" &&
                    e.status === "published" &&
                    matchesCategory(e, c.id),
                ).length;
                return (
                  <a key={c.id} href={href(`chu-de/${g.id}?category=${c.id}`)}>
                    {c.emoji} {c.name} <small>{count} địa điểm</small>
                  </a>
                );
              })}
          </div>
        </div>
      ))}
    </section>
  );
}
