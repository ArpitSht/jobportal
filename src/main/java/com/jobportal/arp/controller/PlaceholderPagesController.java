package com.jobportal.arp.controller;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Iterator;
import java.util.List;

@Controller
public class PlaceholderPagesController {

    @GetMapping("/about")
    public String about(Model model) {
        return "about";
    }

    @GetMapping("/jobs")
    public String jobs(Model model) {
        List<JobCardView> jobItems = new ArrayList<>();
        jobItems.add(JobCardView.sample(1L, "Senior Software Engineer", "Nepal Bank Limited", "NB"));
        jobItems.add(JobCardView.sample(2L, "Digital Marketing Manager", "Siddhartha Capital Ltd.", "SC"));
        jobItems.add(JobCardView.sample(3L, "Civil Engineer", "Himalayan Builders Pvt. Ltd.", "HB"));

        model.addAttribute("jobs", new JobsPage<>(jobItems, 0, 1));
        return "jobs";
    }

    @GetMapping("/dashboard")
    public String dashboard(Model model) {
        // Temporary defaults so dashboard template renders without backend data.
        model.addAttribute("company", new CompanyView("Your Company"));
        model.addAttribute("companySettings", new CompanySettingsForm());

        model.addAttribute("newApplicationsCount", 0);
        model.addAttribute("totalJobsPosted", 0);
        model.addAttribute("jobsThisMonth", 0);
        model.addAttribute("activeListings", 0);
        model.addAttribute("expiredListings", 0);
        model.addAttribute("totalApplications", 0);
        model.addAttribute("newApplicationsToday", 0);
        model.addAttribute("pendingReview", 0);

        model.addAttribute("recentApplications", Collections.emptyList());
        model.addAttribute("jobs", Collections.emptyList());
        model.addAttribute("applications", Collections.emptyList());

        model.addAttribute("currentJobPage", 0);
        model.addAttribute("totalJobPages", 1);
        model.addAttribute("currentAppPage", 0);
        model.addAttribute("totalAppPages", 1);

        return "dashboard";
    }

    @GetMapping("/job-details")
    public String jobDetailsFallback(Model model) {
        return renderJobDetails(1L, model);
    }

    @GetMapping("/jobs/{id}")
    public String jobDetails(@PathVariable Long id, Model model) {
        return renderJobDetails(id, model);
    }

    private String renderJobDetails(Long id, Model model) {
        JobDetailView job = JobDetailView.sample(id);
        List<JobCardView> similarJobs = new ArrayList<>();
        similarJobs.add(JobCardView.sample(11L, "Full-Stack Developer", "Yomari Technologies", "YT"));
        similarJobs.add(JobCardView.sample(12L, "Backend Engineer", "Leapfrog Technology", "LF"));
        similarJobs.add(JobCardView.sample(13L, "QA Engineer", "CloudFactory", "CF"));

        model.addAttribute("job", job);
        model.addAttribute("similarJobs", similarJobs);
        model.addAttribute("isLoggedIn", false);
        model.addAttribute("currentUrl", "/jobs/" + id);
        return "job-details";
    }

    public static class CompanyView {
        private final String name;

        public CompanyView(String name) {
            this.name = name;
        }

        public String getName() {
            return name;
        }
    }

    public static class CompanySettingsForm {
        private String name = "";
        private String contactName = "";
        private String phone = "";
        private String email = "";
        private String industry = "Technology & IT";
        private String description = "";

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getContactName() {
            return contactName;
        }

        public void setContactName(String contactName) {
            this.contactName = contactName;
        }

        public String getPhone() {
            return phone;
        }

        public void setPhone(String phone) {
            this.phone = phone;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getIndustry() {
            return industry;
        }

        public void setIndustry(String industry) {
            this.industry = industry;
        }

        public String getDescription() {
            return description;
        }

        public void setDescription(String description) {
            this.description = description;
        }
    }

    public static class JobsPage<T> implements Iterable<T> {
        private final List<T> content;
        private final int number;
        private final int totalPages;

        public JobsPage(List<T> content, int number, int totalPages) {
            this.content = content;
            this.number = number;
            this.totalPages = Math.max(totalPages, 1);
        }

        public int getNumberOfElements() {
            return content.size();
        }

        public int getTotalElements() {
            return content.size();
        }

        public int getNumber() {
            return number;
        }

        public int getTotalPages() {
            return totalPages;
        }

        public boolean isFirst() {
            return number <= 0;
        }

        public boolean isLast() {
            return number >= totalPages - 1;
        }

        @Override
        public Iterator<T> iterator() {
            return content.iterator();
        }
    }

    public static class JobCardView {
        private Long id;
        private String title;
        private String companyName;
        private String companyInitials;
        private String type;
        private String category;
        private String categorySlug;
        private String location;
        private String locationSlug;
        private String typeSlug;
        private String experience;
        private LocalDate deadline;
        private String summary;
        private String salaryRange;
        private String salaryShort;
        private boolean featured;

        public static JobCardView sample(Long id, String title, String companyName, String initials) {
            JobCardView item = new JobCardView();
            item.id = id;
            item.title = title;
            item.companyName = companyName;
            item.companyInitials = initials;
            item.type = "Full-Time";
            item.category = "IT & Technology";
            item.categorySlug = "it";
            item.location = "Kathmandu";
            item.locationSlug = "kathmandu";
            item.typeSlug = "full-time";
            item.experience = "2+ Years Exp.";
            item.deadline = LocalDate.now().plusDays(15);
            item.summary = "Great opportunity with a verified employer in Nepal.";
            item.salaryRange = "NPR 60,000 - 90,000";
            item.salaryShort = "NPR 60K - 90K";
            item.featured = id % 2 == 1;
            return item;
        }

        public Long getId() { return id; }
        public String getTitle() { return title; }
        public String getCompanyName() { return companyName; }
        public String getCompanyInitials() { return companyInitials; }
        public String getType() { return type; }
        public String getCategory() { return category; }
        public String getCategorySlug() { return categorySlug; }
        public String getLocation() { return location; }
        public String getLocationSlug() { return locationSlug; }
        public String getTypeSlug() { return typeSlug; }
        public String getExperience() { return experience; }
        public LocalDate getDeadline() { return deadline; }
        public String getSummary() { return summary; }
        public String getSalaryRange() { return salaryRange; }
        public String getSalaryShort() { return salaryShort; }
        public boolean isFeatured() { return featured; }
    }

    public static class JobDetailView {
        private Long id;
        private String title;
        private String companyInitials;
        private String companyName;
        private String fullLocation;
        private String location;
        private String type;
        private String category;
        private String experience;
        private LocalDate deadline;
        private int openings;
        private String education;
        private String overview;
        private List<String> responsibilities;
        private List<String> requirements;
        private List<String> benefits;
        private String companyDescription;
        private String salaryShort;
        private boolean savedByCurrentUser;
        private String statusBadgeClass;
        private String status;
        private LocalDate postedOn;
        private String companyIndustry;
        private String companyFounded;
        private String companySize;
        private String companyWebsite;
        private boolean companyVerified;
        private boolean featured;

        public static JobDetailView sample(Long id) {
            JobDetailView item = new JobDetailView();
            item.id = id;
            item.title = "Senior Software Engineer";
            item.companyInitials = "NB";
            item.companyName = "Nepal Bank Limited";
            item.fullLocation = "Kathmandu, Bagmati Province";
            item.location = "Kathmandu";
            item.type = "Full-Time";
            item.category = "IT & Technology";
            item.experience = "5+ Years Experience";
            item.deadline = LocalDate.now().plusDays(20);
            item.openings = 3;
            item.education = "Bachelor's Degree in Computer Science";
            item.overview = "<p>Join our core product team to build secure and scalable software systems.</p>";
            item.responsibilities = List.of(
                    "Build and maintain backend services.",
                    "Collaborate with cross-functional teams.",
                    "Review code and mentor junior developers."
            );
            item.requirements = List.of(
                    "3+ years of Java or Spring Boot experience.",
                    "Strong SQL and API design skills.",
                    "Experience with Git and CI/CD workflows."
            );
            item.benefits = List.of(
                    "Competitive salary and annual bonus.",
                    "Health insurance coverage.",
                    "Professional growth and training support."
            );
            item.companyDescription = "<p>Nepal Bank Limited is one of Nepal's most trusted financial institutions.</p>";
            item.salaryShort = "NPR 80K - 120K";
            item.savedByCurrentUser = false;
            item.statusBadgeClass = "badge-success";
            item.status = "Active";
            item.postedOn = LocalDate.now().minusDays(5);
            item.companyIndustry = "Financial Services";
            item.companyFounded = "1937";
            item.companySize = "3000+";
            item.companyWebsite = "https://www.nbl.com.np";
            item.companyVerified = true;
            item.featured = true;
            return item;
        }

        public Long getId() { return id; }
        public String getTitle() { return title; }
        public String getCompanyInitials() { return companyInitials; }
        public String getCompanyName() { return companyName; }
        public String getFullLocation() { return fullLocation; }
        public String getLocation() { return location; }
        public String getType() { return type; }
        public String getCategory() { return category; }
        public String getExperience() { return experience; }
        public LocalDate getDeadline() { return deadline; }
        public int getOpenings() { return openings; }
        public String getEducation() { return education; }
        public String getOverview() { return overview; }
        public List<String> getResponsibilities() { return responsibilities; }
        public List<String> getRequirements() { return requirements; }
        public List<String> getBenefits() { return benefits; }
        public String getCompanyDescription() { return companyDescription; }
        public String getSalaryShort() { return salaryShort; }
        public boolean isSavedByCurrentUser() { return savedByCurrentUser; }
        public String getStatusBadgeClass() { return statusBadgeClass; }
        public String getStatus() { return status; }
        public LocalDate getPostedOn() { return postedOn; }
        public String getCompanyIndustry() { return companyIndustry; }
        public String getCompanyFounded() { return companyFounded; }
        public String getCompanySize() { return companySize; }
        public String getCompanyWebsite() { return companyWebsite; }
        public boolean isCompanyVerified() { return companyVerified; }
        public boolean isFeatured() { return featured; }
    }
}
