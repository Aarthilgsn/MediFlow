using MediFlowN.Models;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq.Expressions;
using System.Reflection.Emit;


namespace MediFlowN.Contexts
{
    public class RequestTrackerContext : DbContext
    {

        public RequestTrackerContext(DbContextOptions options) : base(options)
        {

        }


        public DbSet<Doctors> Doctors { get; set; }

        public DbSet<Patients> Patients { get; set; }

        public DbSet<Appointments> Appointments { get; set; }
        public DbSet<MedicalRecords> MedicalRecords { get; set; }
        public DbSet<Prescriptions> Prescriptions { get; set; }

        public DbSet<User> Users { get; set; }

        public DbSet<Notifications> Notifications { get; set; }
        public DbSet<Feedback> Feedbacks { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // Configure composite key for Appointments entity
            modelBuilder.Entity<Appointments>()
                .HasKey(a => new { a.AppointmentId });

            // Configure relationships for Appointments entity
            modelBuilder.Entity<Appointments>()
                .HasOne(a => a.Patients)
                .WithMany(p => p.Appointments)
                .HasForeignKey(a => a.PatientId)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<Appointments>()
                .HasOne(a => a.Doctors)
                .WithMany(d => d.Appointments)
                .HasForeignKey(a => a.DoctorId)
                .OnDelete(DeleteBehavior.NoAction);

            //  NEW: map Notifications. Users.Username is the principal key.
            modelBuilder.Entity<Notifications>()
                .HasIndex(n => n.RecipientUsername);

            // If you want a formal FK (optional since you don't have a nav):
            modelBuilder.Entity<Notifications>()
                .HasOne<User>()
                .WithMany()
                .HasForeignKey(n => n.RecipientUsername)
                .HasPrincipalKey(u => u.Username)
                .OnDelete(DeleteBehavior.SetNull);

            //Apply global query filter for soft delete
            ApplySoftDeleteFilter<Doctors>(modelBuilder);
            ApplySoftDeleteFilter<Patients>(modelBuilder);
            ApplySoftDeleteFilter<MedicalRecords>(modelBuilder);
            ApplySoftDeleteFilter<Prescriptions>(modelBuilder);
            ApplySoftDeleteFilter<User>(modelBuilder);
            ApplySoftDeleteFilter<Appointments>(modelBuilder);
        }
        private void ApplySoftDeleteFilter<TEntity>(ModelBuilder modelBuilder)
          where TEntity : class
        {
            var parameter = Expression.Parameter(typeof(TEntity), "e");
            var prop = typeof(TEntity).GetProperty("IsDeleted");
            if (prop != null && prop.PropertyType == typeof(bool))
            {
                var filter = Expression.Lambda<Func<TEntity, bool>>(
                    Expression.Equal(
                        Expression.Property(parameter, prop),
                        Expression.Constant(false)
                    ),
                    parameter
                );
                modelBuilder.Entity<TEntity>().HasQueryFilter(filter);
            }
        }
    }
}