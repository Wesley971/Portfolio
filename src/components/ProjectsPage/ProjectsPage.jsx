import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ProjectCard from "../ProjectCard/ProjectCard";
import { BASE_PATH } from "../../config";

const ProjectsPage = () => {
    const [projects, setProjects] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        fetch(`${BASE_PATH}projects.json`)
            .then(response => response.json())
            .then(data => setProjects(data))
            .catch(error => console.error('Error fetching projects:', error));
    }, []);

    const handleCardClick = (projectId) => {
        navigate(`/projects/${projectId}`);
    };

    return (
        <div className="projects-page">
            <main>
                <section className="projects-section">
                    <div className="projects-heading">
                        <span className="eyebrow">Index</span>
                        <h2>Mes projets</h2>
                        <p className="projects-count">{projects.length} projets, du plus récent au plus ancien</p>
                    </div>
                    <div className="projects-list">
                        {projects.map((project, index) => (
                            <ProjectCard
                                key={project.id}
                                index={index}
                                total={projects.length}
                                title={project.title}
                                description={project.description}
                                imageUrl={project.imageUrl}
                                link={project.link}
                                skills={project.skills}
                                onClick={() => handleCardClick(project.id)}
                            />
                        ))}
                    </div>
                </section>
            </main>
        </div>
    );
};

export default ProjectsPage;
