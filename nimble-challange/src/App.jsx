import { useEffect, useState } from "react";

const BASE_URL =
  "https://botfilter-h5ddh6dye8exb7ha.centralus-01.azurewebsites.net";

const CANDIDATE = {
  uuid: "a21b4fcc-0484-4ccf-bf21-e61427c59c99",
  candidateId: "74113722005",
  applicationId: "77820325005",
};

export default function App() {
  const [jobs, setJobs] = useState([]);
  const [repoUrls, setRepoUrls] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    fetchJobs();
  }, []);

  async function fetchJobs() {
    try {
      const response = await fetch(`${BASE_URL}/api/jobs/get-list`);
      if (!response.ok) throw new Error("Failed to fetch jobs");
      const data = await response.json();
      setJobs(data);
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  }

  function handleRepoChange(jobId, value) {
    setRepoUrls((prev) => ({
      ...prev,
      [jobId]: value,
    }));
  }

  async function handleSubmit(jobId) {
  const repoUrl = repoUrls[jobId];

  if (!repoUrl) {
    alert("Please enter your GitHub repository URL");
    return;
  }

  try {
    const response = await fetch(
      `${BASE_URL}/api/candidate/apply-to-job`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          uuid: CANDIDATE.uuid,
          applicationId: CANDIDATE.applicationId,
          jobId: jobId,
          candidateId: CANDIDATE.candidateId,
          repoUrl: repoUrl,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Submission failed");
    }

    alert("Application submitted successfully");
  } catch (error) {
    alert(error.message);
  }
}

  if (isLoading) {
    return (
      <div className="page center">
        <h2>Loading positions...</h2>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="page center">
        <h2>{errorMessage}</h2>
      </div>
    );
  }

  return (
    <main className="page">
      <h1 className="title">Open Positions</h1>

      <section className="job-list">
        {jobs.map((job) => (
          <article key={job.id} className="job-card">
            <h3>{job.title}</h3>
            <input
              type="text"
              placeholder="GitHub repository URL"
              value={repoUrls[job.id] || ""}
              onChange={(e) =>
                handleRepoChange(job.id, e.target.value)
              }
              className="repo-input"
            />
            <button className="submit-button" onClick={() => handleSubmit(job.id)}>
              Submit
            </button>
          </article>
        ))}
      </section>
    </main>
  );
}