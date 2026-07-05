import { useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { BASE_PATH } from '../../config';

// Hook personnalisé pour la récupération des données du projet
const useFetchProject = (id) => {
    // État pour stocker le projet
    const [project, setProject] = useState(null);
    // État pour stocker les erreurs éventuelles
    const [error, setError] = useState(null);
    // État pour indiquer le chargement
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fonction asynchrone pour récupérer les données du projet
        const fetchProject = async () => {
            try {
                // Récupération des données à partir du fichier JSON
                const response = await fetch(`${BASE_PATH}projects.json`);
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                const data = await response.json();
                // Recherche du projet correspondant à l'identifiant
                const project = data.find(proj => proj.id.toString() === id);
                if (!project) {
                    throw new Error(`Project with id ${id} not found`);
                }
                // Mise à jour de l'état avec les détails du projet
                setProject(project);
            } catch (error) {
                // Gestion des erreurs
                console.error('Error fetching project details:', error);
                setError(error.message);
            } finally {
                // Mise à jour de l'état de chargement
                setLoading(false);
            }
        };

        // Appel de la fonction de récupération des données
        fetchProject();
    }, [id]);

    return { project, error, loading };
};

const BackLink = () => (
    <Link className="back-link" to="/projects">
        <span className="dot" aria-hidden="true"></span>
        Retour à l&apos;index
    </Link>
);

const ProjectDetails = () => {
    // Extraction de l'identifiant du projet à partir des paramètres de l'URL
    const { id } = useParams();
    // Utilisation du hook personnalisé pour récupérer les données du projet
    const { project, error, loading } = useFetchProject(id);

    // Affichage d'un message de chargement pendant la récupération des données
    if (loading) {
        return <div className="project-details-status">Chargement…</div>;
    }

    // Affichage d'un message d'erreur si une erreur s'est produite
    if (error) {
        return (
            <div className="project-details-status">
                <p>Une erreur est survenue : {error}</p>
                <BackLink />
            </div>
        );
    }

    // Affichage d'un message si le projet n'a pas été trouvé
    if (!project) {
        return (
            <div className="project-details-status">
                <p>Projet introuvable.</p>
                <BackLink />
            </div>
        );
    }

    const tags = project.skills ? project.skills.split(',').map((skill) => skill.trim()) : [];

    // Affichage des détails du projet
    return (
        <article className="project-details">
            <BackLink />

            <figure className="project-details-media">
                <img src={project.imageUrl} alt={project.title} />
            </figure>

            <div className="project-details-body">
                <span className="eyebrow">Projet</span>
                <h2>{project.title}</h2>
                <p className="project-description">{project.description}</p>

                {tags.length > 0 && (
                    <ul className="project-details-tags">
                        {tags.map((tag) => (
                            <li key={tag}>{tag}</li>
                        ))}
                    </ul>
                )}

                <p className="skills-description">{project.skillsDescription}</p>

                <a className="btn" href={project.link} target="_blank" rel="noopener noreferrer">
                    Voir le code
                </a>
            </div>
        </article>
    );
};

// Ajout des PropTypes pour valider les propriétés du composant
ProjectDetails.propTypes = {
    id: PropTypes.string.isRequired,
};

export default ProjectDetails;
