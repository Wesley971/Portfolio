import PropTypes from 'prop-types';

const ProjectCard = ({ index, total, title, description, imageUrl, link, skills, onClick }) => {
    const position = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    const tags = skills ? skills.split(',').map((skill) => skill.trim()) : [];

    return (
        <article
            className={`project-row${index % 2 === 1 ? ' project-row--reverse' : ''}`}
            onClick={onClick}
        >
            <figure className="project-row-media">
                <img src={imageUrl} alt={title} />
            </figure>
            <div className="project-row-content">
                <span className="eyebrow">{position}</span>
                <h3>{title}</h3>
                <p>{description}</p>
                {tags.length > 0 && (
                    <ul className="project-row-tags">
                        {tags.map((tag) => (
                            <li key={tag}>{tag}</li>
                        ))}
                    </ul>
                )}
                <a
                    className="btn"
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                >
                    Voir le code
                </a>
            </div>
        </article>
    );
};

ProjectCard.propTypes = {
    index: PropTypes.number.isRequired,
    total: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    imageUrl: PropTypes.string.isRequired,
    link: PropTypes.string.isRequired,
    skills: PropTypes.string,
    onClick: PropTypes.func.isRequired
};

export default ProjectCard;
