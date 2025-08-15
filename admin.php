<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>MAC Government Contracting - Admin Panel</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: #f5f5f5;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        h1 {
            color: #002147;
            text-align: center;
            margin-bottom: 30px;
        }
        .section {
            margin-bottom: 40px;
        }
        .section h2 {
            color: #B8860B;
            border-bottom: 2px solid #B8860B;
            padding-bottom: 10px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
        }
        th, td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }
        th {
            background-color: #002147;
            color: white;
        }
        tr:nth-child(even) {
            background-color: #f2f2f2;
        }
        .status-new {
            background: #28a745;
            color: white;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 12px;
        }
        .no-data {
            text-align: center;
            color: #666;
            padding: 40px;
            font-style: italic;
        }
        .qualification-answers {
            max-width: 200px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .view-details {
            background: #B8860B;
            color: white;
            border: none;
            padding: 4px 8px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 12px;
        }
        .modal {
            display: none;
            position: fixed;
            z-index: 1000;
            left: 0;
            top: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0,0,0,0.5);
        }
        .modal-content {
            background-color: white;
            margin: 15% auto;
            padding: 20px;
            border-radius: 8px;
            width: 80%;
            max-width: 600px;
        }
        .close {
            color: #aaa;
            float: right;
            font-size: 28px;
            font-weight: bold;
            cursor: pointer;
        }
        .close:hover {
            color: black;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>MAC Government Contracting - Admin Panel</h1>
        
        <?php
        // Include the form processor to access functions
        include_once 'form-processor.php';
        
        // Get leads and consultations
        $leads = getLeads();
        $consultations = getConsultations();
        ?>
        
        <!-- Leads Section -->
        <div class="section">
            <h2>Lead Capture Forms (<?php echo count($leads); ?>)</h2>
            
            <?php if (empty($leads)): ?>
                <div class="no-data">No leads captured yet.</div>
            <?php else: ?>
                <table>
                    <thead>
                        <tr>
                            <th>Timestamp</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Status</th>
                            <th>IP Address</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach (array_reverse($leads) as $lead): ?>
                            <tr>
                                <td><?php echo htmlspecialchars($lead['timestamp']); ?></td>
                                <td><?php echo htmlspecialchars($lead['name']); ?></td>
                                <td><?php echo htmlspecialchars($lead['email']); ?></td>
                                <td><?php echo htmlspecialchars($lead['phone']); ?></td>
                                <td><span class="status-new"><?php echo htmlspecialchars($lead['status']); ?></span></td>
                                <td><?php echo htmlspecialchars($lead['ip_address']); ?></td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            <?php endif; ?>
        </div>
        
        <!-- Consultations Section -->
        <div class="section">
            <h2>Consultation Requests (<?php echo count($consultations); ?>)</h2>
            
            <?php if (empty($consultations)): ?>
                <div class="no-data">No consultation requests yet.</div>
            <?php else: ?>
                <table>
                    <thead>
                        <tr>
                            <th>Timestamp</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Message</th>
                            <th>Qualification</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach (array_reverse($consultations) as $index => $consultation): ?>
                            <tr>
                                <td><?php echo htmlspecialchars($consultation['timestamp']); ?></td>
                                <td><?php echo htmlspecialchars($consultation['name']); ?></td>
                                <td><?php echo htmlspecialchars($consultation['email']); ?></td>
                                <td><?php echo htmlspecialchars($consultation['phone']); ?></td>
                                <td><?php echo htmlspecialchars(substr($consultation['message'], 0, 50)) . (strlen($consultation['message']) > 50 ? '...' : ''); ?></td>
                                <td class="qualification-answers">
                                    <?php 
                                    $answers = $consultation['qualification_answers'];
                                    echo htmlspecialchars(implode(', ', array_slice($answers, 0, 2))) . (count($answers) > 2 ? '...' : '');
                                    ?>
                                </td>
                                <td><span class="status-new"><?php echo htmlspecialchars($consultation['status']); ?></span></td>
                                <td>
                                    <button class="view-details" onclick="viewConsultationDetails(<?php echo $index; ?>)">View Details</button>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            <?php endif; ?>
        </div>
    </div>
    
    <!-- Modal for consultation details -->
    <div id="consultationModal" class="modal">
        <div class="modal-content">
            <span class="close" onclick="closeModal()">&times;</span>
            <h2>Consultation Request Details</h2>
            <div id="modalContent"></div>
        </div>
    </div>
    
    <script>
        const consultations = <?php echo json_encode(array_reverse($consultations)); ?>;
        
        function viewConsultationDetails(index) {
            const consultation = consultations[index];
            const modal = document.getElementById('consultationModal');
            const content = document.getElementById('modalContent');
            
            let html = '<div style="line-height: 1.6;">';
            html += '<p><strong>Name:</strong> ' + consultation.name + '</p>';
            html += '<p><strong>Email:</strong> ' + consultation.email + '</p>';
            html += '<p><strong>Phone:</strong> ' + consultation.phone + '</p>';
            html += '<p><strong>Timestamp:</strong> ' + consultation.timestamp + '</p>';
            html += '<p><strong>Message:</strong><br>' + (consultation.message || 'No message provided') + '</p>';
            
            if (consultation.qualification_answers) {
                html += '<h3>Qualification Answers:</h3>';
                for (const [key, value] of Object.entries(consultation.qualification_answers)) {
                    html += '<p><strong>' + key + ':</strong> ' + value + '</p>';
                }
            }
            
            html += '<p><strong>IP Address:</strong> ' + consultation.ip_address + '</p>';
            html += '</div>';
            
            content.innerHTML = html;
            modal.style.display = 'block';
        }
        
        function closeModal() {
            document.getElementById('consultationModal').style.display = 'none';
        }
        
        // Close modal when clicking outside
        window.onclick = function(event) {
            const modal = document.getElementById('consultationModal');
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        }
    </script>
</body>
</html>
