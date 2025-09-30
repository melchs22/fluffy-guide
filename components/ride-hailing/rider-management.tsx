"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Search, UserPlus, MapPin, Phone, User } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Driver {
  driver_id: string
  d_name: string
  d_phone: string
  d_gender: string
  category_name: string
  district: string
  workstation: string
  assigned_by: string
}

interface RiderManagementProps {
  userRole: string
}

export function RiderManagement({ userRole }: RiderManagementProps) {
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedDistrict, setSelectedDistrict] = useState("all")
  const [selectedWorkstation, setSelectedWorkstation] = useState("all")
  const [districts, setDistricts] = useState<string[]>([])
  const [workstations, setWorkstations] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    fetchDrivers()
    fetchDistricts()
    fetchWorkstations()
  }, [])

  const fetchDrivers = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/ride-hailing/drivers")
      if (response.ok) {
        const data = await response.json()
        setDrivers(data.drivers || [])
      }
    } catch (error) {
      console.error("Error fetching drivers:", error)
      toast({
        title: "Error",
        description: "Failed to fetch drivers",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchDistricts = async () => {
    try {
      const response = await fetch("/api/ride-hailing/districts")
      if (response.ok) {
        const data = await response.json()
        setDistricts(data.districts || [])
      }
    } catch (error) {
      console.error("Error fetching districts:", error)
    }
  }

  const fetchWorkstations = async () => {
    try {
      const response = await fetch("/api/ride-hailing/workstations")
      if (response.ok) {
        const data = await response.json()
        setWorkstations(data.workstations?.map((w: any) => w.name) || [])
      }
    } catch (error) {
      console.error("Error fetching workstations:", error)
    }
  }

  const assignRider = async (driverId: string, district: string, workstation: string) => {
    try {
      const response = await fetch("/api/ride-hailing/assign-rider", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          driver_id: driverId,
          district,
          workstation,
        }),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Rider assigned successfully",
        })
        fetchDrivers()
      } else {
        const error = await response.json()
        toast({
          title: "Error",
          description: error.error || "Failed to assign rider",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error assigning rider:", error)
      toast({
        title: "Error",
        description: "Failed to assign rider",
        variant: "destructive",
      })
    }
  }

  const filteredDrivers = drivers.filter((driver) => {
    const matchesSearch =
      driver.d_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      driver.driver_id.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesDistrict = selectedDistrict === "all" || driver.district === selectedDistrict
    const matchesWorkstation = selectedWorkstation === "all" || driver.workstation === selectedWorkstation

    return matchesSearch && matchesDistrict && matchesWorkstation
  })

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <UserPlus className="h-5 w-5" />
            <span>Rider Management</span>
          </CardTitle>
          <CardDescription>Search, assign, and manage riders across districts and workstations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="search">Search Riders</Label>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search by name or ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="district">Filter by District</Label>
              <Select value={selectedDistrict} onValueChange={setSelectedDistrict}>
                <SelectTrigger>
                  <SelectValue placeholder="All districts" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All districts</SelectItem>
                  {districts.map((district) => (
                    <SelectItem key={district} value={district}>
                      {district}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="workstation">Filter by Workstation</Label>
              <Select value={selectedWorkstation} onValueChange={setSelectedWorkstation}>
                <SelectTrigger>
                  <SelectValue placeholder="All workstations" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All workstations</SelectItem>
                  {workstations.map((workstation) => (
                    <SelectItem key={workstation} value={workstation}>
                      {workstation}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Riders ({filteredDrivers.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Loading riders...</div>
          ) : filteredDrivers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No riders found matching your criteria</div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredDrivers.map((driver) => (
                <Card key={driver.driver_id} className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4" />
                        <span className="font-medium">{driver.d_name}</span>
                      </div>
                      <Badge variant={driver.district === "Unknown" ? "secondary" : "default"}>
                        {driver.category_name || "Rider"}
                      </Badge>
                    </div>

                    <div className="space-y-1 text-sm text-muted-foreground">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">ID:</span>
                        <span>{driver.driver_id}</span>
                      </div>
                      {driver.d_phone && (
                        <div className="flex items-center space-x-2">
                          <Phone className="h-3 w-3" />
                          <span>{driver.d_phone}</span>
                        </div>
                      )}
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-3 w-3" />
                        <span>
                          {driver.district} / {driver.workstation}
                        </span>
                      </div>
                      {driver.assigned_by && (
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">Assigned by:</span>
                          <span>{driver.assigned_by}</span>
                        </div>
                      )}
                    </div>

                    {userRole === "manager" && driver.district === "Unknown" && (
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <Select onValueChange={(value) => setSelectedDistrict(value)}>
                            <SelectTrigger className="h-8">
                              <SelectValue placeholder="District" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All districts</SelectItem>
                              {districts.map((district) => (
                                <SelectItem key={district} value={district}>
                                  {district}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>

                          <Select onValueChange={(value) => setSelectedWorkstation(value)}>
                            <SelectTrigger className="h-8">
                              <SelectValue placeholder="Workstation" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All workstations</SelectItem>
                              {workstations.map((workstation) => (
                                <SelectItem key={workstation} value={workstation}>
                                  {workstation}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <Button
                          size="sm"
                          className="w-full"
                          onClick={() => {
                            if (selectedDistrict !== "all" && selectedWorkstation !== "all") {
                              assignRider(driver.driver_id, selectedDistrict, selectedWorkstation)
                            }
                          }}
                          disabled={selectedDistrict === "all" || selectedWorkstation === "all"}
                        >
                          Assign Rider
                        </Button>
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
