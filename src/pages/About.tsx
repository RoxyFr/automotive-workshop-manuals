import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ConfidenceBadge, confidenceHelp } from '../ui/Status';
import type { Confidence } from '../data/types';

export function About() {
  useEffect(() => {
    document.title = 'À propos — Workshop Manuals';
  }, []);
  const levels: Confidence[] = ['verified', 'platform', 'unverified', 'missing'];
  return (
    <div className="page-wrap">
      <div className="about">
        <h1>À propos du projet</h1>
        <p>
          Workshop Manuals est une plateforme de consultation de manuels d’atelier automobile. Chaque véhicule dispose de ses
          propres données (sommaire, procédures, tableaux, illustrations), chargées à la demande. Ajouter un véhicule ne
          demande aucune modification de l’application.
        </p>

        <h2>Ce que contient le manuel, et ce qu’il ne contient pas</h2>
        <p>
          Le contenu est rédigé à partir de sources publiques identifiées, citées sur chaque page. Aucune procédure, valeur de
          serrage ou schéma n’est inventé : quand une information n’a pas été trouvée dans une source fiable, la page l’indique
          et liste ce qui reste à documenter. Le manuel d’atelier du constructeur n’est pas reproduit.
        </p>

        <h2>Niveaux de fiabilité</h2>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {levels.map((l) => (
            <li key={l} style={{ display: 'flex', gap: 12, alignItems: 'baseline', margin: '8px 0' }}>
              <span style={{ width: 100, flex: 'none' }}><ConfidenceBadge value={l} /></span>
              <span>{confidenceHelp[l]}</span>
            </li>
          ))}
        </ul>

        <h2>Illustrations</h2>
        <p>
          Les illustrations sont des dessins vectoriels originaux. Elles sont signalées comme reconstructions ou schémas de
          principe et ne sont jamais présentées comme des documents du constructeur. Lorsqu’une illustration ne peut pas être
          reconstruite fidèlement, elle est marquée « à réaliser ».
        </p>

        <h2>Utilisation</h2>
        <ul>
          <li>Recherche : <kbd>Ctrl K</kbd> ou <kbd>/</kbd> depuis un manuel. Elle couvre les titres, le texte, les couples de serrage et les codes défaut.</li>
          <li>Favoris et historique : enregistrés dans ce navigateur uniquement, sans compte.</li>
          <li>Illustrations : cliquez pour agrandir ; molette ou pincement pour zoomer, glisser pour déplacer.</li>
        </ul>

        <h2>Avertissement</h2>
        <p>
          Projet indépendant, sans lien avec les constructeurs cités. Les marques citées appartiennent à leurs propriétaires.
          Toute intervention sur un véhicule se fait sous la responsabilité de l’intervenant ; vérifiez les valeurs critiques
          (freinage, direction, serrages) dans la documentation officielle du constructeur.
        </p>
        <p><Link to="/">Retour au catalogue</Link></p>
      </div>
    </div>
  );
}

export function NotFound() {
  return (
    <div className="page-wrap">
      <div className="state">
        <h1>Page introuvable</h1>
        <p>Cette adresse ne correspond à aucune page de l’application.</p>
        <Link className="btn" to="/">Retour au catalogue</Link>
      </div>
    </div>
  );
}
