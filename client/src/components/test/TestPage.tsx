import React from "react";
import { useParams, useSearchParams } from "react-router-dom";

const TestPage: React.FC = () => {
    const params = useParams();
    const [query, setQuery] = useSearchParams();

    return (
        <>
            <p>Slug: {params.slug}</p>
            <p>Query: {query.get("search") ?? "none"}</p>
            <button
                type="button"
                onClick={() => {
                    setQuery({ search: "Prashant" });
                }}
            >
                Set params to "Prashant"
            </button>
        </>
    );
};

export default TestPage;
