
from pathlib import Path

from app.services.resume_parser import extract_resume_text
from app.services.resume_section_detector import detect_resume_sections
from app.services.resume_structurer import structure_resume


RESUME_PATH = Path(r"C:\Users\91964\Downloads\Sanskriti_CV.pdf")


def main():
    if not RESUME_PATH.exists():
        print("Resume file not found.")
        return

    file_content = RESUME_PATH.read_bytes()

    resume_text = extract_resume_text(
        RESUME_PATH.name,
        file_content
    )

    if not resume_text.strip():
        print("No readable text found in the resume.")
        return

    section_result = detect_resume_sections(resume_text)

    structured_data = structure_resume(
        section_result["sections"]
    )

    print("\n========== KARMAKHETRA RESUME ANALYSIS ==========")

    print("\n1. DOCUMENT INFORMATION")
    print(f"Filename: {RESUME_PATH.name}")
    print(f"Extracted characters: {len(resume_text)}")
    print(f"Extracted words: {len(resume_text.split())}")

    print("\n2. DETECTED SECTIONS")
    for section in section_result["detected_sections"]:
        print(f"- {section}")

    if section_result["unclassified_text"]:
        print("\nUnclassified header/content:")
        print(section_result["unclassified_text"])

    print("\n3. PROFESSIONAL SUMMARY")
    print(structured_data.professional_summary or "Not extracted")

    print("\n4. TECHNICAL SKILLS")
    if structured_data.technical_skills:
        for skill in structured_data.technical_skills:
            print(f"- {skill}")
    else:
        print("No skills extracted")

    print("\n5. EDUCATION")
    if structured_data.education:
        for index, education in enumerate(
            structured_data.education, start=1
        ):
            print(f"\nEducation {index}")
            print(f"Degree: {education.degree}")
            print(f"Institution: {education.institution}")
            print(f"Field: {education.field_of_study}")
            print(f"Grade: {education.grade}")
            print(f"Start date: {education.start_date}")
            print(f"End date: {education.end_date}")
            print(f"Description: {education.description}")
    else:
        print("No education records extracted")

    print("\n6. WORK EXPERIENCE")
    if structured_data.work_experience:
        for index, experience in enumerate(
            structured_data.work_experience, start=1
        ):
            print(f"\nExperience {index}")
            print(f"Company: {experience.company}")
            print(f"Job title: {experience.job_title}")
            print(f"Employment type: {experience.employment_type}")
            print(
                f"Duration: {experience.start_date} - "
                f"{experience.end_date}"
            )

            print("Responsibilities:")
            for responsibility in experience.responsibilities:
                print(f"- {responsibility}")

            print("Additional context:")
            for context in experience.additional_context:
                print(f"- {context}")
    else:
        print("No work experience extracted")

    print("\n7. PROJECTS")
    if structured_data.projects:
        for index, project in enumerate(
            structured_data.projects, start=1
        ):
            print(f"\nProject {index}: {project.name}")
            print(f"Technologies: {', '.join(project.technologies)}")
            print(f"Description:\n{project.description}")
    else:
        print("No projects extracted")

    print("\n8. CERTIFICATIONS")
    if structured_data.certifications:
        for index, certification in enumerate(
            structured_data.certifications, start=1
        ):
            print(f"\nCertification {index}")
            print(f"Name: {certification.name}")
            print(
                f"Issuer: {certification.issuing_organization}"
            )
            print(f"Issue date: {certification.issue_date}")
    else:
        print("No certifications extracted")

    print("\n9. ACHIEVEMENTS")
    if structured_data.achievements:
        for achievement in structured_data.achievements:
            print(f"- {achievement}")
    else:
        print("No achievements extracted")

    print("\n10. EXTRACURRICULAR ACTIVITIES")
    if structured_data.extracurricular:
        for activity in structured_data.extracurricular:
            print(f"- {activity}")
    else:
        print("No extracurricular activities extracted")

    print("\n11. PERSONAL DETAILS")
    if structured_data.personal_details:
        for key, value in structured_data.personal_details.items():
            print(f"{key}: {value}")
    else:
        print("No personal details extracted")

    print("\n12. COMPLETE STRUCTURED JSON")
    print(structured_data.model_dump_json(indent=4))

    print("\n=================================================")


if __name__ == "__main__":
    main()
